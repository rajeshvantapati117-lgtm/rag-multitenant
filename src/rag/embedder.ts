import dotenv from 'dotenv';
dotenv.config();

// Simple hash-based embedding for testing (no API needed)
// Replace with real embeddings when you have API key
export async function generateEmbedding(text: string): Promise<number[]> {
  const vector = new Array(384).fill(0);
  for (let i = 0; i < text.length; i++) {
    vector[i % 384] += text.charCodeAt(i) / 1000;
  }
  // Normalize
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  return vector.map(v => v / magnitude);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum: number, val: number, i: number) => sum + val * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum: number, val: number) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum: number, val: number) => sum + val * val, 0));
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}