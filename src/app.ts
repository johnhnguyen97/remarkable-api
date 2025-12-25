import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { health, auth, documents, folders } from './routes/index.js';
import { authMiddleware, errorMiddleware } from './middleware/auth.js';

const app = new Hono();

// Global middleware
app.use('*', logger());
app.use('*', cors());
app.use('*', errorMiddleware);

// Health check (no auth required)
app.route('/health', health);

// API routes (auth required)
app.use('/api/*', authMiddleware);
app.route('/api/auth', auth);
app.route('/api/documents', documents);
app.route('/api/folders', folders);

// Root route
app.get('/', (c) => {
  return c.json({
    name: 'reMarkable API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      documents: '/api/documents',
      folders: '/api/folders',
    },
  });
});

// 404 handler
app.notFound((c) => {
  return c.json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found',
    },
  }, 404);
});

export { app };
