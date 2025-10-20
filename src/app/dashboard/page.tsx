import CardMetric from '../../components/CardMetric';
import { prisma } from '../../lib/prisma';
import { requireUser } from '../../lib/auth';
import { formatDate } from '../../lib/utils';

export default async function DashboardPage() {
  const user = await requireUser();

  const dbUser = await prisma.user.upsert({
    where: { id: user.id },
    update: {
      email: user.emailAddresses[0]?.emailAddress ?? `${user.id}@clerk.local`
    },
    create: {
      id: user.id,
      email: user.emailAddresses[0]?.emailAddress ?? `${user.id}@clerk.local`
    }
  });

  const lastScript = await prisma.script.findFirst({
    where: { project: { userId: dbUser.id } },
    orderBy: { createdAt: 'desc' }
  });

  const usagePercent = Math.min(100, Math.round((dbUser.tokensUsed / getQuota(dbUser.plan)) * 100));

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl text-ember-50">Command Deck</h1>
        <p className="mt-2 text-ember-50/70">
          Track momentum, see what shipped last, and prep the next drop.
        </p>
      </div>
      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <CardMetric title="Usage" value={`${dbUser.tokensUsed} / ${getQuota(dbUser.plan)}`} hint={`You have used ${usagePercent}% of your monthly runway.`} />
        <CardMetric
          title="Last Script"
          value={lastScript ? formatDate(lastScript.createdAt) : '—'}
          hint={lastScript ? 'Check Script Studio for the latest draft.' : 'No script yet — craft one now.'}
        />
        <CardMetric title="Next Milestone" value="Mid-roll reset" hint="Refresh your audience at minute 5 — script it in." />
        <CardMetric title="Tips" value="Warm authority" hint="Blend stats with cinematic sensory cues for retention." />
      </section>
    </div>
  );
}

function getQuota(plan: 'FREE' | 'STARTER' | 'PRO') {
  switch (plan) {
    case 'STARTER':
      return 40;
    case 'PRO':
      return 180;
    default:
      return 3;
  }
}
