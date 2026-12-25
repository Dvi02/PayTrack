import Invoice from '../models/Invoice.js';
import Customer from '../models/Customer.js';
import Payment from '../models/Payment.js';
import Reminder from '../models/Reminder.js';
import { buildInvoiceAmounts, toPaise } from '../utils/money.js';
import { remainingBalance, resolveInvoiceStatus } from '../utils/invoiceStatus.js';
import { runWithTransaction, withSession } from '../utils/transaction.js';

export const createInvoice = async (req, res) => {
  try {
    const {
      customer,
      dueDate,
      items,
      tax = 0,
      notes
    } = req.body;

    // Validate required fields
    if (!customer || !dueDate || !items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Please provide customer, due date and invoice items'
      });
    }

    // Check customer ownership
    const existingCustomer = await Customer.findOne({
      _id: customer,
      user: req.user.id
    });

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    if (!dueDate || Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid due date'
      });
    }

    const amounts = buildInvoiceAmounts(items, tax);

    if (amounts.error) {
      return res.status(400).json({
        success: false,
        message: amounts.error
      });
    }

    const status = resolveInvoiceStatus({
      balanceDue: amounts.totalAmount,
      amountPaid: 0,
      dueDate,
      currentStatus: 'Unpaid'
    });

    // Create invoice
    const invoice = await Invoice.create({
      user: req.user.id,
      customer,
      invoiceNumber: `INV-${Date.now()}`,
      dueDate,
      items: amounts.items,
      subtotal: amounts.subtotal,
      tax: amounts.tax,
      totalAmount: amounts.totalAmount,
      amountPaid: 0,
      balanceDue: amounts.totalAmount,
      status,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      invoice
    });

  } catch (error) {
    console.error('Create Invoice Error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Server error while creating invoice'
    });
  }
};

export const getInvoices = async (req, res) => {
    try {
      const invoices = await Invoice.find({
        user: req.user.id
      })
        .populate('customer', 'name email phone businessName')
        .sort({ createdAt: -1 });
  
      res.status(200).json({
        success: true,
        count: invoices.length,
        invoices
      });
  
    } catch (error) {
      console.error('Get Invoices Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while fetching invoices'
      });
    }
  };

export const updateInvoice = async (req, res) => {
    try {
      const invoice = await Invoice.findOne({
        _id: req.params.id,
        user: req.user.id
      });
  
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: 'Invoice not found'
        });
      }
  
      if (invoice.status === 'Cancelled') {
        return res.status(400).json({
          success: false,
          message: 'Cancelled invoices cannot be edited'
        });
      }
  
      const {
        customer,
        dueDate,
        items,
        tax,
        notes
      } = req.body;
  
      // Validate customer ownership
      if (customer) {
        const existingCustomer = await Customer.findOne({
          _id: customer,
          user: req.user.id
        });
  
        if (!existingCustomer) {
          return res.status(404).json({
            success: false,
            message: 'Customer not found'
          });
        }
  
        // Prevent changing customer after payments
        if (
          invoice.amountPaid > 0 &&
          customer.toString() !== invoice.customer.toString()
        ) {
          return res.status(400).json({
            success: false,
            message: 'Customer cannot be changed after payments are recorded'
          });
        }
  
        invoice.customer = customer;
      }
  
      // Update due date
      if (dueDate !== undefined) {
        if (!dueDate || isNaN(Date.parse(dueDate))) {
          return res.status(400).json({
            success: false,
            message: 'Please provide a valid due date'
          });
        }
  
        invoice.dueDate = dueDate;
      }
  
      if (items !== undefined) {
        invoice.items = items;
      }

      if (tax !== undefined) {
        invoice.tax = tax;
      }
  
      // Update notes
      if (notes !== undefined) {
        invoice.notes = notes;
      }
  
      const amounts = buildInvoiceAmounts(
        invoice.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          price: item.price
        })),
        invoice.tax
      );

      if (amounts.error) {
        return res.status(400).json({
          success: false,
          message: amounts.error
        });
      }

      const balanceDue = remainingBalance(
        amounts.totalAmount,
        invoice.amountPaid
      );

      if (toPaise(balanceDue) < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invoice total cannot be less than the amount already paid'
        });
      }

      invoice.items = amounts.items;
      invoice.subtotal = amounts.subtotal;
      invoice.tax = amounts.tax;
      invoice.totalAmount = amounts.totalAmount;
      invoice.balanceDue = balanceDue;
      invoice.status = resolveInvoiceStatus({
        balanceDue,
        amountPaid: invoice.amountPaid,
        dueDate: invoice.dueDate,
        currentStatus: invoice.status
      });
  
      await invoice.save();
  
      res.status(200).json({
        success: true,
        message: 'Invoice updated successfully',
        invoice
      });
  
    } catch (error) {
      console.error('Update Invoice Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while updating invoice'
      });
    }
  };

export const deleteInvoice = async (req, res) => {
    try {
      const outcome = await runWithTransaction(async (session) => {
        const invoice = await withSession(
          Invoice.findOne({
            _id: req.params.id,
            user: req.user.id
          }),
          session
        );

        if (!invoice) {
          return {
            status: 404,
            message: 'Invoice not found'
          };
        }

        const paymentCount = await withSession(
          Payment.countDocuments({
            invoice: invoice._id,
            user: req.user.id
          }),
          session
        );

        if (paymentCount > 0) {
          return {
            status: 400,
            message: 'This invoice has recorded payments and cannot be deleted.'
          };
        }

        await withSession(
          Reminder.deleteMany({
            invoice: invoice._id,
            user: req.user.id
          }),
          session
        );

        await invoice.deleteOne(session ? { session } : undefined);

        return { status: 200 };
      });

      if (outcome.status !== 200) {
        return res.status(outcome.status).json({
          success: false,
          message: outcome.message
        });
      }

      res.status(200).json({
        success: true,
        message: 'Invoice deleted successfully'
      });
  
    } catch (error) {
      console.error('Delete Invoice Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while deleting invoice'
      });
    }
  };