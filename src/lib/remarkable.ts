/**
 * reMarkable Cloud API Client
 * Wrapper around rmapi-js for the HTTP API service
 */

import { register, remarkable, type Remarkable } from 'rmapi-js';
import type { DocumentEntry } from '../types.js';

export class RemarkableClient {
  private api: Remarkable | null = null;
  private deviceToken: string | null = null;

  constructor(deviceToken?: string) {
    this.deviceToken = deviceToken ?? null;
  }

  async registerDevice(code: string): Promise<string> {
    const token = await register(code);
    this.deviceToken = token;
    return token;
  }

  private async getApi(): Promise<Remarkable> {
    if (!this.deviceToken) {
      throw new Error('Not authenticated. Call registerDevice() first or provide a device token.');
    }
    if (!this.api) {
      this.api = await remarkable(this.deviceToken);
    }
    return this.api;
  }

  isAuthenticated(): boolean {
    return this.deviceToken !== null;
  }

  getDeviceToken(): string | null {
    return this.deviceToken;
  }

  setDeviceToken(token: string): void {
    this.deviceToken = token;
    this.api = null;
  }

  async listDocuments(): Promise<DocumentEntry[]> {
    const api = await this.getApi();
    const entries = await api.listItems();
    return entries.map((entry) => ({
      id: entry.id,
      hash: entry.hash,
      type: entry.type as 'DocumentType' | 'CollectionType',
      visibleName: entry.visibleName,
      parent: entry.parent || null,
      lastModified: entry.lastModified,
      pinned: entry.pinned ?? false,
    }));
  }

  async listNotebooks(): Promise<DocumentEntry[]> {
    const docs = await this.listDocuments();
    return docs.filter((doc) => doc.type === 'DocumentType');
  }

  async listFolders(): Promise<DocumentEntry[]> {
    const docs = await this.listDocuments();
    return docs.filter((doc) => doc.type === 'CollectionType');
  }

  async getDocument(id: string): Promise<DocumentEntry | null> {
    const docs = await this.listDocuments();
    return docs.find((doc) => doc.id === id) ?? null;
  }

  async downloadPdf(id: string): Promise<Uint8Array> {
    const api = await this.getApi();
    const doc = await this.getDocument(id);
    if (!doc) throw new Error('Document not found');
    return await api.getPdf(doc.hash);
  }

  async downloadZip(id: string): Promise<Uint8Array> {
    const api = await this.getApi();
    const doc = await this.getDocument(id);
    if (!doc) throw new Error('Document not found');
    return await api.getZip(doc.hash);
  }

  async uploadPdf(name: string, data: Uint8Array, parent?: string): Promise<string> {
    const api = await this.getApi();
    const result = await api.uploadPdf(name, data, { parent });
    return result.id;
  }

  async uploadEpub(name: string, data: Uint8Array, parent?: string): Promise<string> {
    const api = await this.getApi();
    const result = await api.uploadEpub(name, data, { parent });
    return result.id;
  }

  async createFolder(name: string, parent?: string): Promise<string> {
    const api = await this.getApi();
    const result = await api.createFolder(name, { parent });
    return result.id;
  }

  async delete(id: string): Promise<void> {
    const api = await this.getApi();
    const doc = await this.getDocument(id);
    if (!doc) throw new Error('Document not found');
    await api.delete(doc.hash);
  }
}

let defaultClient: RemarkableClient | null = null;

export function getRemarkableClient(token?: string): RemarkableClient {
  if (token) return new RemarkableClient(token);
  if (!defaultClient) {
    defaultClient = new RemarkableClient(process.env.REMARKABLE_DEVICE_TOKEN);
  }
  return defaultClient;
}
