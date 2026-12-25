import cron from 'node-cron';

import Invoice from '../models/Invoice.js';
import User from '../models/User.js';
import admin from '../config/firebaseAdmin.js';
import { getISTDateRange } from '../utils/invoiceStatus.js';
import { isInvalidFcmTokenError, removeFcmToken } from '../utils/fcmTokens.js';

// Send notification to shop owner's registered devices
const sendInvoiceNotification = async (invoice, type) => {
    try {
        const user = await User.findById(invoice.user);

        if (!user || !user.fcmTokens || user.fcmTokens.length === 0) {
            return false;
        }

        const customerName = invoice.customer?.name || 'Customer';

        const title = type === 'due'
            ? 'Invoice Due Tomorrow'
            : 'Invoice Overdue!';

        const body = type === 'due'
            ? `Invoice ${invoice.invoiceNumber} for ${customerName} is due tomorrow. Outstanding: ₹${invoice.balanceDue}.`
            : `Invoice ${invoice.invoiceNumber} for ${customerName} is overdue. Outstanding: ₹${invoice.balanceDue}.`;

        const results = await Promise.all(
            user.fcmTokens.map(async (token) => {
                try {
                    await admin.messaging().send({
                        token,
                        notification: {
                            title,
                            body
                        },
                        webpush: {
                            fcmOptions: {
                                link: '/dashboard'
                            }
                        }
                    });

                    return true;
                } catch (error) {
                    console.error('FCM notification failed:', error.code || 'send-failed');

                    if (isInvalidFcmTokenError(error)) {
                        try {
                            await removeFcmToken(user._id, token);
                        } catch (cleanupError) {
                            console.error('FCM token cleanup failed');
                        }
                    }

                    return false;
                }
            })
        );

        return results.some(Boolean);

    } catch (error) {
        console.error('Invoice notification error:', error.message);
        return false;
    }
};

// Check invoices daily
const checkInvoiceNotifications = async () => {
    try {
        console.log('Checking invoice notifications...');

        const {
            todayStart,
            tomorrowStart,
            dayAfterTomorrow
        } = getISTDateRange();

        // Find overdue invoices
        const overdueInvoices = await Invoice.find({
            dueDate: { $lt: todayStart },
            balanceDue: { $gt: 0 },
            status: { $nin: ['Cancelled', 'Overdue'] }
        }).populate('customer', 'name');

        // Update overdue status independently of notifications
        for (const invoice of overdueInvoices) {
            invoice.status = 'Overdue';
            await invoice.save();

            console.log(`Invoice marked overdue: ${invoice.invoiceNumber}`);

            // Send notification separately
            if (!invoice.overdueReminderSentAt) {
                const sent = await sendInvoiceNotification(invoice, 'overdue');

                if (sent) {
                    invoice.overdueReminderSentAt = new Date();
                    await invoice.save();

                    console.log(`Overdue notification sent: ${invoice.invoiceNumber}`);
                }
            }
        }

        // Find invoices due tomorrow
        const dueInvoices = await Invoice.find({
            dueDate: {
                $gte: tomorrowStart,
                $lt: dayAfterTomorrow
            },
            balanceDue: { $gt: 0 },
            status: { $nin: ['Cancelled', 'Overdue'] },
            dueReminderSentAt: null
        }).populate('customer', 'name');

        for (const invoice of dueInvoices) {
            const sent = await sendInvoiceNotification(invoice, 'due');

            if (sent) {
                invoice.dueReminderSentAt = new Date();
                await invoice.save();

                console.log(`Due notification sent: ${invoice.invoiceNumber}`);
            }
        }

        console.log('Invoice notification check completed.');

    } catch (error) {
        console.error('Invoice scheduler error:', error.message);
    }
};

// Run every day at 9:00 AM Indian Standard Time
const startInvoiceNotificationScheduler = () => {

    // Run once immediately when the server starts
    checkInvoiceNotifications();

    // Then run every day at 9 AM IST
    cron.schedule(
        '0 9 * * *',
        checkInvoiceNotifications,
        { timezone: 'Asia/Kolkata' }
    );

    console.log('Invoice notification scheduler started.');
};

export default startInvoiceNotificationScheduler;