import { pool } from '../db';
import { generateEmbedding, cosineSimilarity } from './embedder';

export interface RetrievedChunk {
  content: string;
  documentId: string;
  filename: string;
  similarity: number;
}

export async function retrieveRelevantChunks(
  question: string,
  tenantId: string,
  topK = 5,
  similarityThreshold = 0.7
): Promise<RetrievedChunk[]> {

  // Generate embedding for the question
  const queryEmbedding = await generateEmbedding(question);

  // Fetch all chunks for THIS tenant only — isolation enforced here
  const result = await pool.query(
    `SELECT dc.id, dc.content, dc.document_id, dc.embedding, d.filename
     FROM document_chunks dc
     JOIN documents d ON dc.document_id = d.id
     WHERE dc.tenant_id = $1
     AND dc.embedding IS NOT NULL`,
    [tenantId]
  );

  if (result.rows.length === 0) return [];

  // Calculate cosine similarity in JavaScript
  const scored = result.rows
    .map((row) => ({
      content: row.content,
      documentId: row.document_id,
      filename: row.filename,
      similarity: cosineSimilarity(queryEmbedding, row.embedding as number[]),
    }))
    .filter((chunk) => chunk.similarity >= similarityThreshold)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return scored;
}