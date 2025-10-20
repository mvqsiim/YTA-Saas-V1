import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { ChatRequestSchema } from '../../../lib/schema';
import { checkRateLimit } from '../../../lib/rateLimit';
import { retrieveContext, composeContextPrompt } from '../../../lib/rag';
import { openai } from '../../../lib/openai';
import { ensureWithinQuota, incrementUsage } from '../../../lib/usage';
import { prisma } from '../../../lib/prisma';

export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const rate = checkRateLimit(userId, { max: 10, windowMs: 60_000 });
    if (!rate.allowed) {
      return new NextResponse('Too many requests', { status: 429 });
    }

    const body = ChatRequestSchema.parse(await req.json());

    await ensureWithinQuota(userId);

    const lastUserMessage = [...body.messages].reverse().find((msg) => msg.role === 'user');
    const contextChunks = lastUserMessage ? await retrieveContext(lastUserMessage.content) : [];
    const contextPrompt = composeContextPrompt(contextChunks);

    const response = await openai.responses.create({
      model: 'gpt-4o-mini',
      input: [
        {
          role: 'system',
          content: `You are CreatorCashX. Ground every answer in the supplied knowledge. Cite sources inline like [${contextChunks
            .map((_, idx) => idx + 1)
            .join(', ')}].\nKnowledge:\n${contextPrompt}`
        },
        ...body.messages
      ]
    });

    const text = response.output_text ?? '';
    const encoder = new TextEncoder();
    const chunks = text.match(/.{1,120}/gs) ?? [text];

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(chunk));
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        controller.close();
      }
    });

    await incrementUsage(userId);

    if (body.projectId) {
      await prisma.project
        .update({
          where: { id: body.projectId },
          data: { updatedAt: new Date() }
        })
        .catch(() => undefined);
    }

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Sources': JSON.stringify(
          contextChunks.map((chunk, idx) => ({
            index: idx + 1,
            source: chunk.metadata?.source,
            topic: chunk.metadata?.topic
          }))
        )
      }
    });
  } catch (error) {
    console.error(error);
    return new NextResponse('Failed to generate response', { status: 500 });
  }
}
