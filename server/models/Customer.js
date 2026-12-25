import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      trim: true,
      lowercase: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    businessName: {
      type: String,
      trim: true
    },

    address: {
      type: String,
      trim: true
    },

    gstin: {
      type: String,
      trim: true,
      uppercase: true
    },

    notes: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

const Customer = mongoose.model('Customer', customerSchema);

export default Customer;