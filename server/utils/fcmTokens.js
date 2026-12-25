import User from '../models/User.js';

const INVALID_FCM_CODES = new Set([
  'messaging/invalid-registration-token',
  'messaging/registration-token-not-registered',
  'messaging/invalid-argument'
]);

export const isInvalidFcmTokenError = (error) =>
  INVALID_FCM_CODES.has(error?.code) ||
  INVALID_FCM_CODES.has(error?.errorInfo?.code);

export const removeFcmToken = async (userId, token) => {
  if (!userId || !token) {
    return;
  }

  await User.updateOne(
    { _id: userId },
    { $pull: { fcmTokens: token } }
  );
};
