import type { Context, Next } from 'hono';
import { config } from '../config.js';

export async function authMiddleware(c: Context, next: Next) {
  const apiKey = c.req.header('X-API-Key');
  
  if (!apiKey || apiKey !== config.apiKey) {
    return c.json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid or missing API key',
      },
    }, 401);
  }
  
  await next();
}

export async function errorMiddleware(c: Context, next: Next) {
  try {
    await next();
  } catch (error) {
    console.error('Error:', error);
    
    const message = error instanceof Error ? error.message : 'Unknown error';
    const statusCode = (error as any).statusCode || 500;
    
    return c.json({
      success: false,
      error: {
        code: statusCode === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR',
        message,
      },
    }, statusCode);
  }
}
