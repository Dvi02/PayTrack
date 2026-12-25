import Invoice from '../models/Invoice.js';
import Customer from '../models/Customer.js';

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

    // Calculate item amounts
    const calculatedItems = items.map((item) => ({
      description: item.description,
      quantity: Number(item.quantity),
      price: Number(item.price),
      amount: Number(item.quantity) * Number(item.price)
    }));

    // Calculate invoice totals
    const subtotal = calculatedItems.reduce(
      (total, item) => total + item.amount,
      0
    );

    const totalTax = Number(tax);
    const totalAmount = subtotal + totalTax;

    // Create invoice
    const invoice = await Invoice.create({
      user: req.user.id,
      customer,
      invoiceNumber: `INV-${Date.now()}`,
      dueDate,
      items: calculatedItems,
      subtotal,
      tax: totalTax,
      totalAmount,
      amountPaid: 0,
      balanceDue: totalAmount,
      status: 'Unpaid',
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
  
      // Update invoice items and recalculate totals
      if (items !== undefined) {
        if (!Array.isArray(items) || items.length === 0) {
          return res.status(400).json({
            success: false,
            message: 'Invoice must contain at least one item'
          });
        }
  
        const calculatedItems = [];
  
        for (const item of items) {
          const quantity = Number(item.quantity);
          const price = Number(item.price);
  
          if (
            !item.description?.trim() ||
            !Number.isFinite(quantity) ||
            !Number.isFinite(price) ||
            quantity <= 0 ||
            price < 0
          ) {
            return res.status(400).json({
              success: false,
              message: 'Please provide valid invoice item details'
            });
          }
  
          calculatedItems.push({
            description: item.description.trim(),
            quantity,
            price,
            amount: quantity * price
          });
        }
  
        invoice.items = calculatedItems;
      }
  
      // Update tax
      if (tax !== undefined) {
        const totalTax = Number(tax);
  
        if (!Number.isFinite(totalTax) || totalTax < 0) {
          return res.status(400).json({
            success: false,
            message: 'Tax must be a valid non-negative amount'
          });
        }
  
        invoice.tax = totalTax;
      }
  
      // Update notes
      if (notes !== undefined) {
        invoice.notes = notes;
      }
  
      // Recalculate invoice totals
      const subtotal = invoice.items.reduce(
        (total, item) => total + item.amount,
        0
      );
  
      const totalAmount = subtotal + invoice.tax;
      const balanceDue = totalAmount - invoice.amountPaid;
  
      // Prevent invoice total from becoming less than amount paid
      if (balanceDue < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invoice total cannot be less than the amount already paid'
        });
      }
  
      invoice.subtotal = subtotal;
      invoice.totalAmount = totalAmount;
      invoice.balanceDue = balanceDue;
  
// Automatically calculate invoice status
const today = new Date();
today.setHours(0, 0, 0, 0);

const dueDateValue = new Date(invoice.dueDate);
dueDateValue.setHours(0, 0, 0, 0);

if (balanceDue === 0) {
  invoice.status = 'Paid';
} else if (dueDateValue < today) {
  invoice.status = 'Overdue';
} else if (invoice.amountPaid > 0) {
  invoice.status = 'Partially Paid';
} else {
  invoice.status = 'Unpaid';
}
  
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
      const invoice = await Invoice.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id
      });
  
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: 'Invoice not found'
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