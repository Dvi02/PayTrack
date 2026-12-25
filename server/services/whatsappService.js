import twilio from 'twilio';

export const sendWhatsAppMessage = async (to, message) => {
  try {
    // Check environment variables
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_WHATSAPP_NUMBER;

    console.log('Twilio SID loaded:', !!sid);
    console.log('Twilio Token loaded:', !!token);
    console.log('Twilio WhatsApp Number loaded:', !!from);

    if (!sid || !token || !from) {
      throw new Error('Twilio credentials are missing. Check your server/.env file.');
    }

    if (!to || !message) {
      throw new Error('Phone number and message are required');
    }

    // Create Twilio client
    const client = twilio(sid, token);

    const formattedNumber = to.startsWith('whatsapp:')
      ? to
      : `whatsapp:${to}`;

    const response = await client.messages.create({
      from,
      to: formattedNumber,
      body: message
    });

    console.log('WhatsApp message sent:', response.sid);

    return {
      success: true,
      messageSid: response.sid
    };

  } catch (error) {
    console.error('WhatsApp Error:', {
      message: error.message,
      code: error.code,
      status: error.status,
      moreInfo: error.moreInfo
    });

    return {
      success: false,
      message: error.message
    };
  }
};