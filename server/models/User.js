import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 6,
            select: false
        },

        businessName: {
            type: String,
            trim: true
        },

        phone: {
            type: String,
            trim: true
        },

        gstin: {
            type: String,
            trim: true,
            uppercase: true
        },

        address: {
            type: String,
            trim: true
        },

        // Firebase notification tokens
        fcmTokens: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model('User', userSchema);

export default User;