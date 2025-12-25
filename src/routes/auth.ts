import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { RemarkableClient } from '../lib/remarkable.js';
import { config } from '../config.js';

const auth = new Hono();

const registerSchema = z.object({
  code: z.string().length(8, 'Code must be 8 characters'),
});

auth.post('/register', zValidator('json', registerSchema), async (c) => {
  const { code } = c.req.valid('json');
  
  try {
    const client = new RemarkableClient();
    const deviceToken = await client.registerDevice(code);
    
    return c.json({
      success: true,
      data: {
        deviceToken,
        message: 'Device registered successfully. Save this token!',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    return c.json({
      success: false,
      error: {
        code: 'REGISTRATION_FAILED',
        message,
      },
    }, 400);
  }
});

auth.get('/status', (c) => {
  const deviceToken = c.req.header('X-Device-Token') || config.remarkableToken;
  
  return c.json({
    success: true,
    data: {
      authenticated: !!deviceToken,
      hasDefaultToken: !!config.remarkableToken,
    },
  });
});

export { auth };
