import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { checkRateLimit } from '../../../../lib/rateLimit';
import { indexDocument } from '../../../../lib/rag';

const UploadSchema = z.object({
  source: z.string().min(2),
  topic: z.string().min(2),
  stance: z.string().min(2),
  content: z.string().min(100)
});

export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const rate = checkRateLimit(`admin-upload-${userId}`, { max: 3, windowMs: 60_000 });
    if (!rate.allowed) {
      return new NextResponse('Too many requests', { status: 429 });
    }

    const body = UploadSchema.parse(await req.json());
    const chunks = await indexDocument(body);
    return NextResponse.json({ indexed: chunks });
  } catch (error) {
    console.error(error);
    return new NextResponse('Failed to index document', { status: 500 });
  }
}
