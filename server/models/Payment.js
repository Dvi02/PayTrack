import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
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

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    paymentDate: {
      type: Date,
      default: Date.now
    },

    paymentMethod: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Other'],
      required: true
    },

    transactionId: {
      type: String,
      trim: true
    },

    notes: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

// One transaction reference per business. Cash payments omit this field.
paymentSchema.index(
  { user: 1, transactionId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      transactionId: { $gt: '' }
    }
  }
);

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;