import { auth, currentUser } from '@clerk/nextjs';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';

export async function requireUser() {
  const { userId } = auth();
  if (!userId) {
    redirect('/');
  }
  const user = await currentUser();
  if (!user) {
    redirect('/');
  }
  return user;
}

export async function getOrCreateDbUser(user: Awaited<ReturnType<typeof currentUser>>) {
  if (!user) throw new Error('User missing');
  const email = user.emailAddresses[0]?.emailAddress ?? `${user.id}@clerk.local`;
  return prisma.user.upsert({
    where: { id: user.id },
    update: { email },
    create: { id: user.id, email }
  });
}
