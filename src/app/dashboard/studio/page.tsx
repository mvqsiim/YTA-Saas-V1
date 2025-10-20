'use client';

import { useState } from 'react';
import { Input } from '../../../components/ui/input';
import { Textarea } from '../../../components/ui/textarea';
import { Button } from '../../../components/ui/button';
import CodeBlock from '../../../components/CodeBlock';
import DownloadButtons from '../../../components/DownloadButtons';
import { Loader2 } from 'lucide-react';

interface ScriptResponse {
  script: unknown;
  markdown: string;
  srt: string;
}

export default function ScriptStudioPage() {
  const [form, setForm] = useState({ niche: '', goal: '', minutes: 10, assets: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScriptResponse | null>(null);

  const submit = async () => {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('/api/scripts', {
        method: 'POST',
        body: JSON.stringify({ ...form, minutes: Number(form.minutes) })
      });
      if (!response.ok || !response.body) throw new Error('Failed');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let payload = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        payload += decoder.decode(value, { stream: true });
      }
      setResult(JSON.parse(payload));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const download = (extension: 'json' | 'md' | 'srt') => {
    if (!result) return;
    let content = '';
    let mime = 'text/plain';
    if (extension === 'json') {
      content = JSON.stringify(result.script, null, 2);
      mime = 'application/json';
    } else if (extension === 'md') {
      content = result.markdown;
      mime = 'text/markdown';
    } else {
      content = result.srt;
      mime = 'text/plain';
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `faceless-playbook-script.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-ember-50">Script Studio</h1>
        <p className="mt-2 text-ember-50/70">Build long-form retention machines with beat-level direction and export-ready assets.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr,1.4fr]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!loading) void submit();
          }}
          className="space-y-4 rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember"
        >
          <div>
            <label className="text-sm uppercase tracking-[0.3em] text-ember-50/60">Niche</label>
            <Input value={form.niche} onChange={(e) => setForm((prev) => ({ ...prev, niche: e.target.value }))} placeholder="Faceless finance automation" />
          </div>
          <div>
            <label className="text-sm uppercase tracking-[0.3em] text-ember-50/60">Goal</label>
            <Input value={form.goal} onChange={(e) => setForm((prev) => ({ ...prev, goal: e.target.value }))} placeholder="Hook viewers in first 60 seconds" />
          </div>
          <div>
            <label className="text-sm uppercase tracking-[0.3em] text-ember-50/60">Minutes</label>
            <Input type="number" value={form.minutes} onChange={(e) => setForm((prev) => ({ ...prev, minutes: Number(e.target.value) }))} min={5} max={20} />
          </div>
          <div>
            <label className="text-sm uppercase tracking-[0.3em] text-ember-50/60">Assets</label>
            <Textarea value={form.assets} onChange={(e) => setForm((prev) => ({ ...prev, assets: e.target.value }))} placeholder="Existing clips, brand voice, testimonials" rows={4} />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Generate Script'}
          </Button>
        </form>
        <div className="space-y-4">
          {result ? (
            <>
              <CodeBlock language="json" content={JSON.stringify(result.script, null, 2)} />
              <CodeBlock language="markdown" content={result.markdown} />
              <DownloadButtons
                onDownloadJson={() => download('json')}
                onDownloadMarkdown={() => download('md')}
                onDownloadSrt={() => download('srt')}
              />
            </>
          ) : (
            <div className="flex h-full min-h-[320px] items-center justify-center rounded-3xl border border-dashed border-ember-500/20 bg-black/20 text-ember-50/60">
              {loading ? 'Rendering storyline…' : 'Output will render here.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
