'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

const links = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/chat', label: 'Chat' },
  { href: '/dashboard/studio', label: 'Script Studio' },
  { href: '/dashboard/hooks', label: 'Hook Lab' },
  { href: '/dashboard/thumbs', label: 'Thumbnail Briefs' },
  { href: '/dashboard/planner', label: '30-Day Planner' },
  { href: '/dashboard/admin', label: 'Admin' }
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-30 flex items-center justify-between border-b border-ember-500/20 bg-black/40 px-6 py-4 backdrop-blur">
      <div className="hidden gap-3 md:flex">
        {links.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className="relative inline-flex items-center">
              <span
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium text-ember-50/80 transition hover:text-ember-50',
                  active && 'text-ember-50'
                )}
              >
                {item.label}
              </span>
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-ember-500/20 shadow-ember"
                  transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                />
              )}
            </Link>
          );
        })}
      </div>
      <Link href="/dashboard" className="font-display text-lg uppercase tracking-[0.3em] text-ember-50">
        FP — AI
      </Link>
    </nav>
  );
}
