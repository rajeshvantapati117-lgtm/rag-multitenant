export interface Tenant {
  id: string;
  name: string;
  api_key: string;
  created_at: Date;
}

export interface Document {
  id: string;
  tenant_id: string;
  filename: string;
  file_size: number;
  chunk_count: number;
  status: 'processing' | 'ready' | 'failed';
  created_at: Date;
}

export interface DocumentChunk {
  id: string;
  tenant_id: string;
  document_id: string;
  content: string;
  chunk_index: number;
  embedding?: number[];
  created_at: Date;
}

export interface QueryRequest {
  question: string;
}

export interface QueryResponse {
  answer: string;
  sources: Array<{
    documentId: string;
    filename: string;
    similarity: number;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}