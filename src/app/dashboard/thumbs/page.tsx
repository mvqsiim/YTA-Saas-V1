'use client';

import { useState } from 'react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Loader2 } from 'lucide-react';
import CodeBlock from '../../../components/CodeBlock';

interface Brief {
  focal_subject: string;
  emotion: string;
  background_motif: string;
  prop_list: string[] | string;
  color_contrast: string;
  composition: string;
  negative_space_notes: string;
  text_cap: string;
}

export default function ThumbnailBriefsPage() {
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [briefs, setBriefs] = useState<Brief[]>([]);

  const run = async () => {
    setLoading(true);
    setBriefs([]);
    try {
      const response = await fetch('/api/thumbs', {
        method: 'POST',
        body: JSON.stringify({ niche })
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
      setBriefs(JSON.parse(json));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyJson = () => {
    if (!briefs.length) return;
    void navigator.clipboard.writeText(JSON.stringify(briefs, null, 2));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-ember-50">Thumbnail Briefs</h1>
        <p className="mt-2 text-ember-50/70">Five art-directed thumbnail concepts with ember-forward contrast.</p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!loading) void run();
        }}
        className="flex flex-col gap-4 rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember md:flex-row"
      >
        <Input value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="Automation storytelling" className="md:flex-1" />
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Generate'}
          </Button>
          <Button type="button" variant="ghost" onClick={copyJson} disabled={!briefs.length}>
            Copy JSON
          </Button>
        </div>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {briefs.map((brief, idx) => (
          <div key={idx} className="rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember">
            <p className="text-xs uppercase tracking-[0.3em] text-ember-50/60">Concept {idx + 1}</p>
            <h2 className="mt-2 font-display text-xl text-ember-50">{brief.focal_subject}</h2>
            <ul className="mt-4 space-y-2 text-sm text-ember-50/80">
              <li><strong>Emotion:</strong> {brief.emotion}</li>
              <li><strong>Background:</strong> {brief.background_motif}</li>
              <li><strong>Props:</strong> {Array.isArray(brief.prop_list) ? brief.prop_list.join(', ') : brief.prop_list}</li>
              <li><strong>Contrast:</strong> {brief.color_contrast}</li>
              <li><strong>Composition:</strong> {brief.composition}</li>
              <li><strong>Negative Space:</strong> {brief.negative_space_notes}</li>
              <li><strong>Text Cap:</strong> {brief.text_cap}</li>
            </ul>
          </div>
        ))}
      </div>
      {briefs.length > 0 && <CodeBlock language="json" content={JSON.stringify(briefs, null, 2)} />}
    </div>
  );
}
