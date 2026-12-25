import Reminder from '../models/Reminder.js';
import Invoice from '../models/Invoice.js';
import { sendWhatsAppMessage } from '../services/whatsappService.js';

// Convert Indian mobile numbers into international format
const formatPhoneNumber = (phone) => {
  let cleaned = phone.replace(/[\s()-]/g, '');

  if (/^\d{10}$/.test(cleaned)) {
    cleaned = `+91${cleaned}`;
  } else if (/^91\d{10}$/.test(cleaned)) {
    cleaned = `+${cleaned}`;
  }

  if (!/^\+\d{10,15}$/.test(cleaned)) {
    throw new Error('Customer phone number is invalid');
  }

  return cleaned;
};

// Create and send reminder
export const createReminder = async (req, res) => {
  try {
    const { invoice, reminderType = 'Manual' } = req.body;

    if (!invoice) {
      return res.status(400).json({
        success: false,
        message: 'Please provide invoice ID'
      });
    }

    if (!['Manual', 'WhatsApp'].includes(reminderType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reminder type'
      });
    }

    const existingInvoice = await Invoice.findOne({
      _id: invoice,
      user: req.user.id
    }).populate('customer');

    if (!existingInvoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (existingInvoice.balanceDue <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No outstanding balance for this invoice'
      });
    }

    const customer = existingInvoice.customer;

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    const message = `Dear ${customer.name}, your invoice ${existingInvoice.invoiceNumber} has an outstanding balance of ₹${existingInvoice.balanceDue}. Please complete your payment by ${existingInvoice.dueDate.toDateString()}. Thank you.`;

    // Create reminder record
    const reminder = await Reminder.create({
      user: req.user.id,
      invoice: existingInvoice._id,
      customer: customer._id,
      message,
      reminderType,
      status: 'Pending'
    });

    // Manual reminder
    if (reminderType === 'Manual') {
      return res.status(201).json({
        success: true,
        message: 'Manual reminder created successfully',
        reminder
      });
    }

    // WhatsApp reminder
    try {
      if (!customer.phone) {
        throw new Error('Customer phone number is missing');
      }

      const phone = formatPhoneNumber(customer.phone);

      const result = await sendWhatsAppMessage(
        phone,
        message
      );

      if (!result.success) {
        throw new Error(result.message);
      }

      reminder.status = 'Sent';
      reminder.sentAt = new Date();

      await reminder.save();

      return res.status(201).json({
        success: true,
        message: 'WhatsApp reminder sent successfully',
        messageSid: result.messageSid,
        reminder
      });

    } catch (sendError) {
      console.error('WhatsApp Sending Error:', sendError.message);

      reminder.status = 'Failed';
      await reminder.save();

      const safeClientMessages = new Set([
        'Customer phone number is missing',
        'Customer phone number is invalid'
      ]);

      return res.status(502).json({
        success: false,
        message: safeClientMessages.has(sendError.message)
          ? sendError.message
          : 'Failed to send WhatsApp reminder. Please try again later.',
        reminder
      });
    }

  } catch (error) {
    console.error('Create Reminder Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error while creating reminder'
    });
  }
};


// Get all reminders
export const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({
      user: req.user.id
    })
      .populate('invoice', 'invoiceNumber totalAmount balanceDue status')
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reminders.length,
      reminders
    });

  } catch (error) {
    console.error('Get Reminders Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error while fetching reminders'
    });
  }
};