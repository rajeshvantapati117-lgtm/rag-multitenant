export interface TextChunk {
  content: string;
  index: number;
}

export function chunkText(text: string, chunkSize = 500, overlap = 50): TextChunk[] {
  const words = text.split(/\s+/);
  const chunks: TextChunk[] = [];
  let i = 0;
  let index = 0;

  while (i < words.length) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    if (chunk.trim()) {
      chunks.push({ content: chunk, index: index++ });
    }
    i += chunkSize - overlap;
  }

  return chunks;
}