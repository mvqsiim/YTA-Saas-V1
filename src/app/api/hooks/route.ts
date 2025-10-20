import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { HooksRequestSchema } from '../../../lib/schema';
import { loadPrompt } from '../../../lib/prompts';
import { openai } from '../../../lib/openai';
import { ensureWithinQuota, incrementUsage } from '../../../lib/usage';
import { prisma } from '../../../lib/prisma';
import { checkRateLimit } from '../../../lib/rateLimit';

export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const rate = checkRateLimit(`hooks-${userId}`, { max: 6, windowMs: 60_000 });
    if (!rate.allowed) {
      return new NextResponse('Too many requests', { status: 429 });
    }

    const body = HooksRequestSchema.parse(await req.json());

    await ensureWithinQuota(userId);

    const prompt = await loadPrompt('hookLab');

    const response = await openai.responses.create({
      model: 'gpt-4o-mini',
      input: [
        { role: 'system', content: prompt.replace('{{niche}}', body.niche) }
      ],
      temperature: 0.9
    });

    const csv = response.output_text ?? '';

    const project = await prisma.project.upsert({
      where: { id: body.projectId ?? `${userId}-default` },
      update: { niche: body.niche, name: body.niche },
      create: { id: body.projectId ?? `${userId}-default`, userId, name: body.niche, niche: body.niche }
    });

    await prisma.hookSet.create({
      data: {
        projectId: project.id,
        csv
      }
    });

    await incrementUsage(userId);

    const encoder = new TextEncoder();
    const chunks = csv.match(/.{1,120}/gs) ?? [csv];
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(chunk));
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        controller.close();
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8'
      }
    });
  } catch (error) {
    console.error(error);
    return new NextResponse('Failed to generate hooks', { status: 500 });
  }
}
