import type { Metadata } from 'next';
import { Inter, Cinzel } from 'next/font/google';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import PostHogPageView from '../components/PostHogPageView';
import { cn } from '../lib/utils';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-display' });

export const metadata: Metadata = {
  title: 'Faceless Playbook — AI',
  description:
    'CreatorCashX intelligence engine for faceless YouTube growth: chat, scripts, hooks, thumbnails, and 30-day plans.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className={cn('bg-midnight text-ember-50', inter.variable, cinzel.variable)}>
        <body className="min-h-screen bg-midnight text-ember-50 antialiased">
          <div className="pointer-events-none fixed inset-0 -z-10 bg-emberGlow" />
          <PostHogPageView />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
