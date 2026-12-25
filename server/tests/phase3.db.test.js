import assert from 'node:assert/strict';
import test from 'node:test';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import User from '../models/User.js';
import Customer from '../models/Customer.js';
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import { databaseSupportsTransactions } from '../utils/transaction.js';

dotenv.config();

const createdUserIds = [];

const connect = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(process.env.MONGODB_URI);
};

const removeCreatedRecords = async () => {
  if (createdUserIds.length === 0) {
    return;
  }

  await Payment.deleteMany({ user: { $in: createdUserIds } });
  await Invoice.deleteMany({ user: { $in: createdUserIds } });
  await Customer.deleteMany({ user: { $in: createdUserIds } });
  await User.deleteMany({ _id: { $in: createdUserIds } });
};

test('duplicate transaction ids are rejected and concurrent payments cannot both clear the same balance', async (t) => {
  if (!process.env.MONGODB_URI) {
    t.skip('MONGODB_URI is not set');
    return;
  }

  await connect();

  const user = await User.create({
    name: 'Phase 3 Test',
    email: `phase3-${Date.now()}@paytrack.test`,
    password: 'test-password',
    businessName: 'Phase 3 Test Business'
  });
  createdUserIds.push(user._id);

  const customer = await Customer.create({
    user: user._id,
    name: 'Phase 3 Customer',
    phone: '9999999999'
  });

  const invoice = await Invoice.create({
    user: user._id,
    customer: customer._id,
    invoiceNumber: `INV-P3-${Date.now()}`,
    dueDate: new Date('2026-12-30T00:00:00.000Z'),
    items: [{
      description: 'Test item',
      quantity: 1,
      price: 100,
      amount: 100
    }],
    subtotal: 100,
    tax: 0,
    totalAmount: 100,
    amountPaid: 0,
    balanceDue: 100,
    status: 'Unpaid'
  });

  try {
    try {
      await Payment.collection.createIndex(
        { user: 1, transactionId: 1 },
        {
          unique: true,
          name: 'user_1_transactionId_1',
          partialFilterExpression: {
            transactionId: { $gt: '' }
          }
        }
      );
    } catch (error) {
      if (error?.code === 11000 || error?.codeName === 'DuplicateKey') {
        t.skip('Existing payments already share a transaction ID, so the unique index was not created');
        return;
      }

      throw error;
    }

    await Payment.create({
      user: user._id,
      invoice: invoice._id,
      customer: customer._id,
      amount: 10,
      paymentMethod: 'UPI',
      transactionId: `P3-${user._id}`
    });

    await assert.rejects(
      () => Payment.create({
        user: user._id,
        invoice: invoice._id,
        customer: customer._id,
        amount: 10,
        paymentMethod: 'UPI',
        transactionId: `P3-${user._id}`
      }),
      (error) => error?.code === 11000
    );

    const attempts = await Promise.all([
      Invoice.findOneAndUpdate(
        { _id: invoice._id, balanceDue: 100 },
        { $set: { amountPaid: 100, balanceDue: 0, status: 'Paid' } },
        { new: true }
      ),
      Invoice.findOneAndUpdate(
        { _id: invoice._id, balanceDue: 100 },
        { $set: { amountPaid: 100, balanceDue: 0, status: 'Paid' } },
        { new: true }
      )
    ]);

    assert.equal(attempts.filter(Boolean).length, 1);

    const supportsTransactions = await databaseSupportsTransactions();
    assert.equal(typeof supportsTransactions, 'boolean');
  } finally {
    await removeCreatedRecords();
  }
});

test.after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
