import 'dotenv/config';

export const config = {
  port: parseInt(process.env.PORT || '3200', 10),
  apiKey: process.env.API_KEY || 'dev-key-123',
  remarkableToken: process.env.REMARKABLE_DEVICE_TOKEN,
};
