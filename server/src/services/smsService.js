// backend/services/smsService.js
const twilio = require('twilio');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function sendNewItemAlert(to, text) {
  if (!to) return;
  try {
    const msg = await client.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER, // your Twilio trial number
      to,
      body: text,
    });
    console.log('SMS sent:', msg.sid);
  } catch (err) {
    console.error('SMS error:', err.message);
  }
}

module.exports = { sendNewItemAlert };
