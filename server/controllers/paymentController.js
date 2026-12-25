import Payment from '../models/Payment.js';
import Invoice from '../models/Invoice.js';
import { roundMoney, toPaise, fromPaise } from '../utils/money.js';
import { resolveInvoiceStatus } from '../utils/invoiceStatus.js';
import { runWithTransaction, withSession } from '../utils/transaction.js';

const PAYMENT_METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Other'];

export const recordPayment = async (req, res) => {
    try {
      const {
        invoice,
        amount,
        paymentMethod,
        transactionId,
        notes
      } = req.body;
  
      if (!invoice || amount === undefined || amount === null || amount === '' || !paymentMethod) {
        return res.status(400).json({
          success: false,
          message: 'Please provide invoice, amount and payment method'
        });
      }

      if (!PAYMENT_METHODS.includes(paymentMethod)) {
        return res.status(400).json({
          success: false,
          message: 'Please select a valid payment method'
        });
      }
  
      const paymentAmount = roundMoney(amount);
  
      if (!Number.isFinite(paymentAmount) || toPaise(paymentAmount) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Payment amount must be greater than zero'
        });
      }

      const normalizedTransactionId = typeof transactionId === 'string'
        ? transactionId.trim()
        : '';

      const outcome = await runWithTransaction(async (session) => {
        const existingInvoice = await withSession(
          Invoice.findOne({
            _id: invoice,
            user: req.user.id
          }),
          session
        );

        if (!existingInvoice) {
          return {
            status: 404,
            message: 'Invoice not found'
          };
        }

        if (existingInvoice.status === 'Cancelled') {
          return {
            status: 400,
            message: 'Cannot record payment for a cancelled invoice'
          };
        }

        if (normalizedTransactionId) {
          const duplicate = await withSession(
            Payment.findOne({
              user: req.user.id,
              transactionId: normalizedTransactionId
            }),
            session
          );

          if (duplicate) {
            return {
              status: 409,
              message: 'This transaction ID has already been recorded'
            };
          }
        }

        if (toPaise(paymentAmount) > toPaise(existingInvoice.balanceDue)) {
          return {
            status: 400,
            message: 'Payment amount cannot exceed balance due'
          };
        }

        const amountPaid = fromPaise(
          toPaise(existingInvoice.amountPaid) + toPaise(paymentAmount)
        );
        const balanceDue = fromPaise(
          toPaise(existingInvoice.totalAmount) - toPaise(amountPaid)
        );

        if (toPaise(balanceDue) < 0) {
          return {
            status: 400,
            message: 'Payment amount cannot exceed balance due'
          };
        }

        const status = resolveInvoiceStatus({
          balanceDue,
          amountPaid,
          dueDate: existingInvoice.dueDate,
          currentStatus: existingInvoice.status
        });

        const updatedInvoice = await withSession(
          Invoice.findOneAndUpdate(
            {
              _id: existingInvoice._id,
              user: req.user.id,
              balanceDue: existingInvoice.balanceDue,
              status: { $ne: 'Cancelled' }
            },
            {
              $set: {
                amountPaid,
                balanceDue,
                status
              }
            },
            { returnDocument: 'after' }
          ),
          session
        );

        if (!updatedInvoice) {
          return {
            status: 409,
            message: 'This invoice was updated by another payment. Please try again.'
          };
        }

        const [payment] = await Payment.create(
          [{
            user: req.user.id,
            invoice: existingInvoice._id,
            customer: existingInvoice.customer,
            amount: paymentAmount,
            paymentMethod,
            ...(normalizedTransactionId
              ? { transactionId: normalizedTransactionId }
              : {}),
            notes
          }],
          session ? { session } : undefined
        );

        return {
          status: 201,
          payment,
          invoice: updatedInvoice
        };
      });

      if (outcome.status !== 201) {
        return res.status(outcome.status).json({
          success: false,
          message: outcome.message
        });
      }
  
      res.status(201).json({
        success: true,
        message: 'Payment recorded successfully',
        payment: outcome.payment,
        invoice: outcome.invoice
      });
  
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'This transaction ID has already been recorded'
        });
      }

      console.error('Record Payment Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while recording payment'
      });
    }
  };

export const getPayments = async (req, res) => {
    try {
      const payments = await Payment.find({
        user: req.user.id
      })
        .populate('invoice', 'invoiceNumber totalAmount')
        .populate('customer', 'name email phone')
        .sort({ createdAt: -1 });
  
      res.status(200).json({
        success: true,
        count: payments.length,
        payments
      });
  
    } catch (error) {
      console.error('Get Payments Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while fetching payments'
      });
    }
  };