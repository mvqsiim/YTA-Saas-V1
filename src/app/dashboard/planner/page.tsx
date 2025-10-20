'use client';

import { useState } from 'react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Loader2 } from 'lucide-react';
import CodeBlock from '../../../components/CodeBlock';

interface PlannerResponse {
  weekly_themes?: string[];
  posting_windows?: Record<string, string[]>;
  titles?: string[];
  batching_workflow?: string;
  [key: string]: unknown;
}

export default function PlannerPage() {
  const [niche, setNiche] = useState('');
  const [region, setRegion] = useState<'EU' | 'US'>('EU');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<PlannerResponse | null>(null);

  const run = async () => {
    setLoading(true);
    setPlan(null);
    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        body: JSON.stringify({ niche, region })
      });
      if (!response.ok || !response.body) throw new Error('Failed');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let json = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        json += decoder.decode(value, { stream: true });
      }
      setPlan(JSON.parse(json));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const downloadMd = () => {
    if (!plan) return;
    const markdown = `# 30-Day Content Plan\n\n## Weekly Themes\n${(plan.weekly_themes ?? []).map((theme) => `- ${theme}`).join('\n')}\n\n## Posting Windows\n${Object.entries(plan.posting_windows ?? {}).map(([key, value]) => `- ${key}: ${value.join(', ')}`).join('\n')}\n\n## Title Ideas\n${(plan.titles ?? []).map((title) => `- ${title}`).join('\n')}\n\n## Batching Workflow\n${plan.batching_workflow ?? ''}`;
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'faceless-playbook-plan.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-ember-50">30-Day Planner</h1>
        <p className="mt-2 text-ember-50/70">Cadence, windows, and themes orchestrated for retention loops.</p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!loading) void run();
        }}
        className="flex flex-col gap-4 rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember lg:flex-row"
      >
        <Input value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="Niche focus" className="lg:flex-1" />
        <select
          value={region}
          onChange={(event) => setRegion(event.target.value as 'EU' | 'US')}
          className="h-11 rounded-xl border border-ember-500/20 bg-black/40 px-4 text-sm text-ember-50"
        >
          <option value="EU">EU</option>
          <option value="US">US</option>
        </select>
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Generate'}
        </Button>
      </form>
      {plan ? (
        <div className="space-y-6">
          <div className="rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember">
            <h2 className="font-display text-xl text-ember-50">Weekly Themes</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ember-50/80">
              {(plan.weekly_themes ?? []).map((theme, idx) => (
                <li key={idx}>{theme}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember">
            <h2 className="font-display text-xl text-ember-50">Posting Windows</h2>
            <ul className="mt-3 space-y-2 text-ember-50/80">
              {Object.entries(plan.posting_windows ?? {}).map(([regionKey, windows]) => (
                <li key={regionKey}>
                  <span className="font-semibold text-ember-50">{regionKey}:</span> {windows.join(', ')}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember">
            <h2 className="font-display text-xl text-ember-50">Title Ideas</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ember-50/80">
              {(plan.titles ?? []).map((title, idx) => (
                <li key={idx}>{title}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember">
            <h2 className="font-display text-xl text-ember-50">Batching Workflow</h2>
            <p className="mt-3 whitespace-pre-wrap text-ember-50/80">{plan.batching_workflow ?? ''}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={downloadMd}>
              Export Markdown
            </Button>
            <Button variant="outline" onClick={() => void navigator.clipboard.writeText(JSON.stringify(plan, null, 2))}>
              Copy JSON
            </Button>
          </div>
          <CodeBlock language="json" content={JSON.stringify(plan, null, 2)} />
        </div>
      ) : (
        <div className="flex min-h-[240px] items-center justify-center rounded-3xl border border-dashed border-ember-500/20 bg-black/20 text-ember-50/60">
          {loading ? 'Mapping 30-day cadence…' : 'Run the planner to visualize your publishing sequence.'}
        </div>
      )}
    </div>
  );
}
