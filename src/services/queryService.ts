import Groq from 'groq-sdk';
import { retrieveRelevantChunks } from '../rag/retriever';
import { QueryResponse } from '../models/types';
import dotenv from 'dotenv';

dotenv.config();

let groqClient: Groq | null = null;

function getGroq(): Groq {
  if (!groqClient) {
    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  return groqClient;
}

export async function processQuery(
  tenantId: string,
  question: string
): Promise<QueryResponse> {

  // Retrieve relevant chunks (tenant-filtered)
  const chunks = await retrieveRelevantChunks(question, tenantId);

  // Low confidence fallback
  if (chunks.length === 0) {
    return {
      answer: "I don't have enough information in your knowledge base to answer this question.",
      sources: [],
    };
  }

  // Build context
  const context = chunks.map((c) => c.content).join('\n\n---\n\n');

  // Generate answer using Groq (free + fast)
  const groq = getGroq();
  const response = await groq.chat.completions.create({
    model: 'llama3-8b-8192',
    messages: [
      {
        role: 'system',
        content: `You are a helpful assistant. Answer questions ONLY using the context provided below.
If the answer is not found in the context, say "I don't know based on the available documents."
Never make up information.

Context:
${context}`,
      },
      { role: 'user', content: question },
    ],
    temperature: 0.1,
  });

  return {
    answer: response.choices[0].message.content || 'No answer generated.',
    sources: chunks.map((c) => ({
      documentId: c.documentId,
      filename: c.filename,
      similarity: Math.round(c.similarity * 100) / 100,
    })),
  };
}