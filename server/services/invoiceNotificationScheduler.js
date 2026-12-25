import cron from 'node-cron';

import Invoice from '../models/Invoice.js';
import User from '../models/User.js';
import admin from '../config/firebaseAdmin.js';

// Send notification to shop owner's registered devices
const sendInvoiceNotification = async (invoice, type) => {
    try {
        const user = await User.findById(invoice.user);

        if (!user || !user.fcmTokens || user.fcmTokens.length === 0) {
            return false;
        }

        const customerName = invoice.customer?.name || 'Customer';

        let title;
        let body;

        if (type === 'due') {
            title = 'Invoice Due Tomorrow';
            body = `Invoice ${invoice.invoiceNumber} for ${customerName} is due tomorrow. Outstanding: ₹${invoice.balanceDue}.`;
        } else {
            title = 'Invoice Overdue!';
            body = `Invoice ${invoice.invoiceNumber} for ${customerName} is overdue. Outstanding: ₹${invoice.balanceDue}.`;
        }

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
                    console.error('FCM notification failed:', error.message);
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

        // Use UTC calendar dates because invoice dates are stored as dates.
        const today = new Date();
        const todayStart = new Date(Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            today.getUTCDate()
        ));

        const tomorrowStart = new Date(todayStart);
        tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);

        const dayAfterTomorrow = new Date(tomorrowStart);
        dayAfterTomorrow.setUTCDate(dayAfterTomorrow.getUTCDate() + 1);

        // Find invoices due tomorrow
        const dueInvoices = await Invoice.find({
            dueDate: {
                $gte: tomorrowStart,
                $lt: dayAfterTomorrow
            },
            balanceDue: { $gt: 0 },
            status: { $ne: 'Cancelled' },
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

        // Find overdue invoices
        const overdueInvoices = await Invoice.find({
            dueDate: { $lt: todayStart },
            balanceDue: { $gt: 0 },
            status: { $ne: 'Cancelled' },
            overdueReminderSentAt: null
        }).populate('customer', 'name');

        for (const invoice of overdueInvoices) {
            const sent = await sendInvoiceNotification(invoice, 'overdue');

            if (sent) {
                invoice.status = 'Overdue';
                invoice.overdueReminderSentAt = new Date();

                await invoice.save();

                console.log(`Overdue notification sent: ${invoice.invoiceNumber}`);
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