'use client';

import { useState } from 'react';
import { Input } from '../../../components/ui/input';
import { Textarea } from '../../../components/ui/textarea';
import { Button } from '../../../components/ui/button';
import CodeBlock from '../../../components/CodeBlock';
import { Loader2 } from 'lucide-react';

export default function AdminPage() {
  const [form, setForm] = useState({ source: '', topic: '', stance: '', content: '' });
  const [loading, setLoading] = useState(false);
  const [indexed, setIndexed] = useState<number | null>(null);

  const upload = async () => {
    setLoading(true);
    setIndexed(null);
    try {
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      if (!response.ok) throw new Error('Failed');
      const data = await response.json();
      setIndexed(data.indexed);
      setForm({ source: '', topic: '', stance: '', content: '' });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-ember-50">Admin Ops</h1>
        <p className="mt-2 text-ember-50/70">Upload documents, monitor prompt files, and track indexing throughput.</p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!loading) void upload();
        }}
        className="grid gap-4 rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember lg:grid-cols-2"
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-[0.3em] text-ember-50/60">Source</label>
            <Input value={form.source} onChange={(e) => setForm((prev) => ({ ...prev, source: e.target.value }))} placeholder="CreatorCashX - Monetization PDF" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.3em] text-ember-50/60">Topic</label>
            <Input value={form.topic} onChange={(e) => setForm((prev) => ({ ...prev, topic: e.target.value }))} placeholder="Monetization flywheel" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.3em] text-ember-50/60">Stance</label>
            <Input value={form.stance} onChange={(e) => setForm((prev) => ({ ...prev, stance: e.target.value }))} placeholder="Aggressive growth" />
          </div>
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.3em] text-ember-50/60">Content</label>
          <Textarea
            rows={12}
            value={form.content}
            onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
            placeholder="Paste cleaned text from PDF extraction."
          />
        </div>
        <div className="lg:col-span-2 flex justify-end gap-3">
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Index Document'}
          </Button>
        </div>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember">
          <h2 className="font-display text-xl text-ember-50">Prompt Files</h2>
          <p className="mt-3 text-sm text-ember-50/70">Prompts are stored at <code>src/lib/prompts</code>. Edit them, redeploy, and the workspace will pick up updates instantly.</p>
        </div>
        <div className="rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember">
          <h2 className="font-display text-xl text-ember-50">Index Status</h2>
          <p className="mt-3 text-sm text-ember-50/70">{indexed ? `${indexed} chunks ingested.` : 'Awaiting upload.'}</p>
        </div>
      </div>
      <CodeBlock language="bash" content={`curl -X POST https://yourdomain/api/admin/upload \\\n  -H 'Content-Type: application/json' \\\n  -d '{"source":"CreatorCashX Deck","topic":"Retention","stance":"Authoritative","content":"..."}'`} />
    </div>
  );
}
