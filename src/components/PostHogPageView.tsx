'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import posthog from 'posthog-js';

export default function PostHogPageView() {
  const pathname = usePathname();

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_POSTHOG_KEY || !process.env.NEXT_PUBLIC_POSTHOG_HOST) return;
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      capture_pageview: false
    });
  }, []);

  useEffect(() => {
    if (!posthog || !process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
    posthog.capture('$pageview');
  }, [pathname]);

  return null;
}
