import { serve } from '@hono/node-server';
import { app } from './app.js';
import { config } from './config.js';

console.log('Starting reMarkable API server...');
console.log('Port:', config.port);
console.log('API Key configured:', !!config.apiKey);
console.log('Default device token:', config.remarkableToken ? 'configured' : 'not set');

serve({
  fetch: app.fetch,
  port: config.port,
}, (info) => {
  console.log('');
  console.log('=================================');
  console.log('reMarkable API running at:');
  console.log('  http://localhost:' + info.port);
  console.log('=================================');
  console.log('');
  console.log('Endpoints:');
  console.log('  GET  /health           - Health check');
  console.log('  GET  /api/auth/status  - Auth status');
  console.log('  POST /api/auth/register - Register device');
  console.log('  GET  /api/documents    - List documents');
  console.log('  GET  /api/documents/:id - Get document');
  console.log('  GET  /api/documents/:id/pdf - Download PDF');
  console.log('  GET  /api/documents/:id/zip - Download ZIP');
  console.log('  DELETE /api/documents/:id - Delete document');
  console.log('  GET  /api/folders      - List folders');
  console.log('  POST /api/folders      - Create folder');
  console.log('');
  console.log('Headers required:');
  console.log('  X-API-Key: your-api-key');
  console.log('  X-Device-Token: your-remarkable-token (optional if configured in .env)');
});
