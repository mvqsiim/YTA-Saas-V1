import { prisma } from './prisma';
import { createEmbedding } from './openai';

type ChunkOptions = {
  chunkSize?: number;
  overlap?: number;
};

export function chunkText(text: string, { chunkSize = 800, overlap = 120 }: ChunkOptions = {}) {
  const clean = text.replace(/\s+/g, ' ').trim();
  const tokens = clean.split(' ');
  const chunks: string[] = [];

  for (let i = 0; i < tokens.length; i += chunkSize - overlap) {
    const slice = tokens.slice(i, i + chunkSize);
    if (slice.length === 0) continue;
    chunks.push(slice.join(' '));
    if (i + chunkSize >= tokens.length) break;
  }

  return chunks;
}

export async function indexDocument({
  source,
  topic,
  stance,
  content
}: {
  source: string;
  topic: string;
  stance: string;
  content: string;
}) {
  const chunks = chunkText(content);
  const embeddings = await createEmbedding({ input: chunks });

  await prisma.$transaction(
    chunks.map((chunk, idx) =>
      prisma.docChunk.create({
        data: {
          source,
          topic,
          stance,
          content: chunk,
          embedding: embeddings[idx]
        }
      })
    )
  );

  return chunks.length;
}

function cosineSimilarity(a: number[], b: number[]) {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dot / (magA * magB + 1e-8);
}

export type RetrievedChunk = { id: string; content: string; metadata: { source: string; topic: string; stance: string }; embedding: number[] };

function maxMarginalRelevance(queryEmbedding: number[], docs: { embedding: number[]; chunk: RetrievedChunk }[], lambda = 0.5, topK = 6) {
  const selected: typeof docs = [];
  const candidates = docs.slice();

  while (selected.length < Math.min(topK, candidates.length)) {
    let bestScore = -Infinity;
    let bestDocIndex = -1;

    candidates.forEach((doc, idx) => {
      const relevance = cosineSimilarity(queryEmbedding, doc.embedding);
      let diversityPenalty = 0;
      if (selected.length > 0) {
        const maxSimilarity = Math.max(...selected.map((s) => cosineSimilarity(doc.embedding, s.embedding)));
        diversityPenalty = (1 - lambda) * maxSimilarity;
      }
      const score = lambda * relevance - diversityPenalty;
      if (score > bestScore) {
        bestScore = score;
        bestDocIndex = idx;
      }
    });

    if (bestDocIndex === -1) break;
    selected.push(candidates.splice(bestDocIndex, 1)[0]);
  }

  return selected;
}

export async function retrieveContext(query: string, { topK = 6 } = {}) {
  const [queryEmbedding] = await createEmbedding({ input: [query] });
  const docs = await prisma.$queryRawUnsafe<RetrievedChunk[]>(
    `SELECT id, content, jsonb_build_object('source', source, 'topic', topic, 'stance', stance) as metadata, embedding FROM "DocChunk" ORDER BY embedding <=> $1 LIMIT $2`,
    queryEmbedding,
    topK * 4
  );

  const enriched = docs.map((doc) => ({ embedding: doc.embedding, chunk: doc }));
  const ranked = maxMarginalRelevance(queryEmbedding, enriched, 0.6, topK);
  return ranked.map((item) => item.chunk);
}

export function composeContextPrompt(chunks: { content: string; metadata: { source: string; topic: string; stance: string } }[]) {
  return chunks
    .map((chunk) => {
      const meta = chunk.metadata ?? { source: 'unknown', topic: 'general', stance: 'neutral' };
      return `Source: ${meta.source}\nTopic: ${meta.topic}\nStance: ${meta.stance}\nExcerpt: ${chunk.content}`;
    })
    .join('\n\n');
}
