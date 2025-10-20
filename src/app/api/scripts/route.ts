import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { ScriptRequestSchema } from '../../../lib/schema';
import { loadPrompt } from '../../../lib/prompts';
import { openai } from '../../../lib/openai';
import { ensureWithinQuota, incrementUsage } from '../../../lib/usage';
import { prisma } from '../../../lib/prisma';
import { scriptToMarkdown, scriptToSrt, type ScriptPayload } from '../../../lib/script';
import { checkRateLimit } from '../../../lib/rateLimit';

export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const rate = checkRateLimit(`script-${userId}`, { max: 6, windowMs: 60_000 });
    if (!rate.allowed) {
      return new NextResponse('Too many requests', { status: 429 });
    }

    const body = ScriptRequestSchema.parse(await req.json());

    await ensureWithinQuota(userId);

    const systemPrompt = await loadPrompt('scriptSystem');

    const response = await openai.responses.create({
      model: 'gpt-4o-mini',
      input: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: JSON.stringify(body)
        }
      ],
      temperature: 0.8
    });

    const text = response.output_text ?? '';
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    const jsonPayload = start !== -1 && end !== -1 ? text.slice(start, end + 1) : text;
    const scriptJson = JSON.parse(jsonPayload) as ScriptPayload;
    const markdown = scriptToMarkdown(scriptJson);
    const srt = scriptToSrt(scriptJson);

    const project = await prisma.project.upsert({
      where: {
        id: body.projectId ?? `${userId}-default`
      },
      update: {
        name: body.projectName ?? scriptJson.meta.title || body.niche,
        niche: scriptJson.meta.niche || body.niche
      },
      create: {
        id: body.projectId ?? `${userId}-default`,
        userId,
        name: body.projectName ?? scriptJson.meta.title || body.niche,
        niche: scriptJson.meta.niche || body.niche
      }
    });

    await prisma.script.create({
      data: {
        projectId: project.id,
        json: scriptJson as unknown as Record<string, unknown>,
        markdown
      }
    });

    await incrementUsage(userId);

    const payload = JSON.stringify({ script: scriptJson, markdown, srt });
    const encoder = new TextEncoder();
    const chunks = payload.match(/.{1,120}/gs) ?? [payload];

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
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error(error);
    return new NextResponse('Failed to generate script', { status: 500 });
  }
}
