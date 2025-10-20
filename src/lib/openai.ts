import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  console.warn('OPENAI_API_KEY is not set. AI features will be disabled.');
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function streamChatCompletion({
  messages,
  model = 'gpt-4o-mini',
  temperature = 0.7
}: {
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[];
  model?: string;
  temperature?: number;
}) {
  return openai.responses.stream({
    model,
    input: messages,
    temperature
  });
}

export async function createEmbedding({ input }: { input: string[] }) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-large',
    input
  });
  return response.data.map((item) => item.embedding);
}
