import User from '../models/User.js';
import admin from '../config/firebaseAdmin.js';
import { isInvalidFcmTokenError, removeFcmToken } from '../utils/fcmTokens.js';

// Save Firebase notification token
export const saveFCMToken = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Notification token is required'
            });
        }

        await User.findByIdAndUpdate(
            req.user.id,
            {
                $addToSet: { fcmTokens: token }
            }
        );

        res.status(200).json({
            success: true,
            message: 'Notification token saved successfully'
        });

    } catch (error) {
        console.error('Save FCM Token Error:', error.code || 'save-failed');

        res.status(500).json({
            success: false,
            message: 'Unable to save notification token'
        });
    }
};

// Send test notification
export const sendTestNotification = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.fcmTokens.length) {
            return res.status(404).json({
                success: false,
                message: 'No registered notification devices found'
            });
        }

        const results = await Promise.all(
            user.fcmTokens.map(async (token) => {
                try {
                    await admin.messaging().send({
                        token,
                        notification: {
                            title: 'PayTrack Notification',
                            body: 'Your Firebase notifications are working!'
                        },
                        webpush: {
                            fcmOptions: {
                                link: '/dashboard'
                            }
                        }
                    });

                    return { token, success: true };

                } catch (error) {
                    console.error('FCM Error:', error.code || 'send-failed');

                    if (isInvalidFcmTokenError(error)) {
                        await removeFcmToken(user._id, token);
                    }

                    return { token, success: false };
                }
            })
        );

        const successful = results.filter(
            result => result.success
        ).length;

        res.status(200).json({
            success: successful > 0,
            message: successful > 0
                ? 'Test notification sent successfully'
                : 'Unable to send notification',
            successful
        });

    } catch (error) {
        console.error('Test Notification Error:', error.code || 'send-failed');

        res.status(500).json({
            success: false,
            message: 'Unable to send notification'
        });
    }
};