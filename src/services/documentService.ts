import { pool } from '../db';
import { v4 as uuidv4 } from 'uuid';
import { extractTextFromPDF } from '../rag/pdfParser';
import { chunkText } from '../rag/chunker';
import { generateEmbedding } from '../rag/embedder';
import { Document } from '../models/types';

export async function uploadDocument(
  tenantId: string,
  filename: string,
  fileBuffer: Buffer,
  fileSize: number
): Promise<Document> {

  // Insert document record
  const docResult = await pool.query(
    `INSERT INTO documents (tenant_id, filename, file_size, status)
     VALUES ($1, $2, $3, 'processing')
     RETURNING *`,
    [tenantId, filename, fileSize]
  );
  const document = docResult.rows[0];

  // Process in background
  processDocument(document.id, tenantId, fileBuffer).catch(console.error);

  return document;
}

async function processDocument(
  documentId: string,
  tenantId: string,
  fileBuffer: Buffer
): Promise<void> {
  try {
    // Extract text
    const text = await extractTextFromPDF(fileBuffer);

    // Chunk text
    const chunks = chunkText(text);

    // Generate embeddings and store each chunk
    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk.content);
      await pool.query(
        `INSERT INTO document_chunks
         (tenant_id, document_id, content, chunk_index, embedding)
         VALUES ($1, $2, $3, $4, $5)`,
        [tenantId, documentId, chunk.content, chunk.index, JSON.stringify(embedding)]
      );
    }

    // Update document status
    await pool.query(
      `UPDATE documents
       SET status = 'ready', chunk_count = $1
       WHERE id = $2`,
      [chunks.length, documentId]
    );
  } catch (error) {
    await pool.query(
      `UPDATE documents SET status = 'failed' WHERE id = $1`,
      [documentId]
    );
    throw error;
  }
}

export async function getDocumentsByTenant(tenantId: string): Promise<Document[]> {
  const result = await pool.query(
    'SELECT * FROM documents WHERE tenant_id = $1 ORDER BY created_at DESC',
    [tenantId]
  );
  return result.rows;
}

export async function deleteDocument(
  documentId: string,
  tenantId: string
): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM documents
     WHERE id = $1 AND tenant_id = $2
     RETURNING id`,
    [documentId, tenantId]
  );
  return result.rowCount! > 0;
}