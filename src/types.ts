/**
 * Type definitions for the reMarkable API
 */

export interface DocumentEntry {
  id: string;
  hash: string;
  type: 'DocumentType' | 'CollectionType';
  visibleName: string;
  parent: string | null;
  lastModified: string;
  pinned: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface RegisterRequest {
  code: string;
}

export interface RegisterResponse {
  deviceToken: string;
  message: string;
}

export interface DocumentListResponse {
  documents: DocumentEntry[];
  count: number;
}

export interface Config {
  port: number;
  apiKey: string;
  remarkableToken?: string;
}
