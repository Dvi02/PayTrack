import Payment from '../models/Payment.js';
import Invoice from '../models/Invoice.js';

export const recordPayment = async (req, res) => {
    try {
      const {
        invoice,
        amount,
        paymentMethod,
        transactionId,
        notes
      } = req.body;
  
      // Validate required fields
      if (!invoice || !amount || !paymentMethod) {
        return res.status(400).json({
          success: false,
          message: 'Please provide invoice, amount and payment method'
        });
      }
  
      // Validate payment amount
      const paymentAmount = Number(amount);
  
      if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Payment amount must be greater than zero'
        });
      }
  
      // Find invoice belonging to logged-in user
      const existingInvoice = await Invoice.findOne({
        _id: invoice,
        user: req.user.id
      });
  
      if (!existingInvoice) {
        return res.status(404).json({
          success: false,
          message: 'Invoice not found'
        });
      }
  
      if (existingInvoice.status === 'Cancelled') {
        return res.status(400).json({
          success: false,
          message: 'Cannot record payment for a cancelled invoice'
        });
      }
  
      // Check payment does not exceed balance
      if (paymentAmount > existingInvoice.balanceDue) {
        return res.status(400).json({
          success: false,
          message: 'Payment amount cannot exceed balance due'
        });
      }
  
      // Create payment record
      const payment = await Payment.create({
        user: req.user.id,
        invoice: existingInvoice._id,
        customer: existingInvoice.customer,
        amount: paymentAmount,
        paymentMethod,
        transactionId,
        notes
      });
  
      // Update invoice amounts
      existingInvoice.amountPaid += paymentAmount;
  
      existingInvoice.balanceDue = Math.max(
        0,
        existingInvoice.totalAmount - existingInvoice.amountPaid
      );
  
      // Update invoice status
      if (existingInvoice.balanceDue === 0) {
        existingInvoice.status = 'Paid';
      } else if (existingInvoice.dueDate < new Date()) {
        existingInvoice.status = 'Overdue';
      } else {
        existingInvoice.status = 'Partially Paid';
      }
  
      await existingInvoice.save();
  
      res.status(201).json({
        success: true,
        message: 'Payment recorded successfully',
        payment,
        invoice: existingInvoice
      });
  
    } catch (error) {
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