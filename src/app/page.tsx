import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <section className="max-w-4xl text-center">
        <div className="mb-8 flex justify-center">
          <BrandLogo size={88} />
        </div>
        <h1 className="font-display text-4xl tracking-tight text-ember-50 sm:text-6xl">
          Faceless Playbook — AI
        </h1>
        <p className="mt-6 text-lg text-ember-50/80">
          Channel the CreatorCashX operating system. Chat with the vault, architect binge-worthy scripts, craft
          magnetic hooks, and orchestrate a 30-day publishing plan — all in one cinematic workspace.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-full border border-ember-500 px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-ember-50 shadow-ember transition hover:bg-ember-500/20"
          >
            Enter Control Room
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
          <Link
            href="https://www.skool.com/faceless-playbook-2516"
            target="_blank"
            className="inline-flex items-center rounded-full border border-ember-500/40 px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-ember-50/70 transition hover:border-ember-500 hover:text-ember-50"
          >
            Join the Skool
          </Link>
        </div>
      </section>
    </main>
  );
}
