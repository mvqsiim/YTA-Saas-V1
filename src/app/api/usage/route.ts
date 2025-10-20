import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '../../../lib/prisma';
import { quotaForPlan } from '../../../lib/usage';

export async function GET() {
  const { userId } = auth();
  if (!userId) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return NextResponse.json({ quota: 0, used: 0 });
  }

  return NextResponse.json({ quota: quotaForPlan(user.plan), used: user.tokensUsed, plan: user.plan });
}
