import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { RemarkableClient } from '../lib/remarkable.js';
import { config } from '../config.js';

const documents = new Hono();

// Helper to get client with token from header or config
function getClient(c: any): RemarkableClient {
  const token = c.req.header('X-Device-Token') || config.remarkableToken;
  if (!token) {
    throw new Error('No device token provided. Set X-Device-Token header or configure REMARKABLE_DEVICE_TOKEN.');
  }
  return new RemarkableClient(token);
}

// List all documents
documents.get('/', async (c) => {
  const client = getClient(c);
  const type = c.req.query('type'); // 'notebook', 'folder', or undefined for all
  
  let docs;
  if (type === 'notebook') {
    docs = await client.listNotebooks();
  } else if (type === 'folder') {
    docs = await client.listFolders();
  } else {
    docs = await client.listDocuments();
  }
  
  return c.json({
    success: true,
    data: {
      documents: docs,
      count: docs.length,
    },
  });
});

// Get single document
documents.get('/:id', async (c) => {
  const client = getClient(c);
  const id = c.req.param('id');
  
  const doc = await client.getDocument(id);
  if (!doc) {
    return c.json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Document not found' },
    }, 404);
  }
  
  return c.json({
    success: true,
    data: { document: doc },
  });
});

// Download as PDF
documents.get('/:id/pdf', async (c) => {
  const client = getClient(c);
  const id = c.req.param('id');
  
  const pdf = await client.downloadPdf(id);
  
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="document.pdf"',
    },
  });
});

// Download as ZIP
documents.get('/:id/zip', async (c) => {
  const client = getClient(c);
  const id = c.req.param('id');
  
  const zip = await client.downloadZip(id);
  
  return new Response(zip, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="document.zip"',
    },
  });
});

// Delete document
documents.delete('/:id', async (c) => {
  const client = getClient(c);
  const id = c.req.param('id');
  
  await client.delete(id);
  
  return c.json({
    success: true,
    data: { message: 'Document deleted' },
  });
});

export { documents };
