import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    invoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Invoice',
      required: true
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true
    },

    message: {
      type: String,
      required: true
    },

    reminderType: {
      type: String,
      enum: ['Email', 'SMS', 'WhatsApp', 'Manual'],
      default: 'Manual'
    },

    status: {
      type: String,
      enum: ['Pending', 'Sent', 'Failed'],
      default: 'Pending'
    },

    sentAt: {
      type: Date
    }
  },
  { timestamps: true }
);

const Reminder = mongoose.model('Reminder', reminderSchema);

export default Reminder;