import { prisma } from './prisma';
import { pricingTiers } from './stripe';
import type { PlanTier } from '@prisma/client';

function placeholderEmail(userId: string) {
  return `${userId}@faceless.playbook`;
}

export async function ensureWithinQuota(userId: string) {
  let user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    user = await prisma.user.create({
      data: { id: userId, email: placeholderEmail(userId) }
    });
  }
  const quota = pricingTiers[user.plan].quota;
  if (user.tokensUsed >= quota) {
    throw new Error('Quota exceeded. Upgrade to unlock more generations.');
  }
  return user;
}

export async function incrementUsage(userId: string) {
  return prisma.user.upsert({
    where: { id: userId },
    update: { tokensUsed: { increment: 1 } },
    create: { id: userId, email: placeholderEmail(userId), tokensUsed: 1 }
  });
}

export function quotaForPlan(plan: PlanTier) {
  return pricingTiers[plan].quota;
}
