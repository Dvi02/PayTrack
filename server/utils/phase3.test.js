import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';

import { buildInvoiceAmounts, roundMoney } from './money.js';
import { isOverdueInIST, resolveInvoiceStatus } from './invoiceStatus.js';
import { pickCustomerUpdates } from './customerUpdates.js';
import { isInvalidFcmTokenError } from './fcmTokens.js';
import { isTokenExpired } from '../../client/src/utils/authSession.js';

test('customer update ignores owner and internal fields', () => {
  const updates = pickCustomerUpdates({
    name: 'Rahul',
    phone: '9876543210',
    user: 'someone-else',
    _id: 'customer-id',
    password: 'secret',
    fcmTokens: ['device']
  });

  assert.deepEqual(updates, {
    name: 'Rahul',
    phone: '9876543210'
  });
  assert.equal(Object.hasOwn(updates, 'user'), false);
});

test('currency totals stay exact to the paisa', () => {
  const amounts = buildInvoiceAmounts([
    { description: 'First', quantity: 1, price: 0.1 },
    { description: 'Second', quantity: 1, price: 0.2 }
  ], 0.1);

  assert.equal(amounts.error, undefined);
  assert.equal(amounts.subtotal, 0.3);
  assert.equal(amounts.tax, 0.1);
  assert.equal(amounts.totalAmount, 0.4);
  assert.equal(roundMoney(0.1 + 0.2), 0.3);
});

test('a due date stays open through the end of that day in India', () => {
  const dueDate = '2026-12-30T00:00:00.000Z';
  const morningInIndia = new Date('2026-12-30T02:00:00.000Z');
  const nextDayInIndia = new Date('2026-12-30T18:30:00.000Z');

  assert.equal(isOverdueInIST(dueDate, morningInIndia), false);
  assert.equal(isOverdueInIST(dueDate, nextDayInIndia), true);

  assert.equal(resolveInvoiceStatus({
    balanceDue: 100,
    amountPaid: 40,
    dueDate,
    currentStatus: 'Partially Paid'
  }, morningInIndia), 'Partially Paid');

  assert.equal(resolveInvoiceStatus({
    balanceDue: 100,
    amountPaid: 40,
    dueDate,
    currentStatus: 'Partially Paid'
  }, nextDayInIndia), 'Overdue');

  assert.equal(resolveInvoiceStatus({
    balanceDue: 0,
    amountPaid: 100,
    dueDate,
    currentStatus: 'Unpaid'
  }, nextDayInIndia), 'Paid');
});

test('invalid Firebase tokens are recognized for cleanup', () => {
  assert.equal(
    isInvalidFcmTokenError({ code: 'messaging/registration-token-not-registered' }),
    true
  );
  assert.equal(
    isInvalidFcmTokenError({ errorInfo: { code: 'messaging/invalid-argument' } }),
    true
  );
  assert.equal(
    isInvalidFcmTokenError({ code: 'messaging/internal-error' }),
    false
  );
});

test('expired and valid sessions are detected from the token expiry', () => {
  const expired = jwt.sign({ id: 'user' }, 'test-secret', { expiresIn: -10 });
  const active = jwt.sign({ id: 'user' }, 'test-secret', { expiresIn: '1h' });

  assert.equal(isTokenExpired(expired), true);
  assert.equal(isTokenExpired(active), false);
  assert.equal(isTokenExpired('not-a-token'), true);
});
