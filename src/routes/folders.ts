import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { RemarkableClient } from '../lib/remarkable.js';
import { config } from '../config.js';

const folders = new Hono();

function getClient(c: any): RemarkableClient {
  const token = c.req.header('X-Device-Token') || config.remarkableToken;
  if (!token) {
    throw new Error('No device token provided.');
  }
  return new RemarkableClient(token);
}

// List all folders
folders.get('/', async (c) => {
  const client = getClient(c);
  const folderList = await client.listFolders();
  
  return c.json({
    success: true,
    data: {
      folders: folderList,
      count: folderList.length,
    },
  });
});

// Create folder
const createFolderSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  parent: z.string().optional(),
});

folders.post('/', zValidator('json', createFolderSchema), async (c) => {
  const client = getClient(c);
  const { name, parent } = c.req.valid('json');
  
  const id = await client.createFolder(name, parent);
  
  return c.json({
    success: true,
    data: {
      id,
      message: 'Folder created successfully',
    },
  }, 201);
});

export { folders };
