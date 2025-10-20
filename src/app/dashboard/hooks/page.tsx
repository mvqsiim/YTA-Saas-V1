'use client';

import { useState } from 'react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/table';
import { Loader2 } from 'lucide-react';

interface HookRow {
  hook: string;
  angle: string;
  riskiness: string;
  cold_audience_clarity: string;
}

export default function HookLabPage() {
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [hooks, setHooks] = useState<HookRow[]>([]);
  const [titles, setTitles] = useState<string[]>([]);
  const [raw, setRaw] = useState('');

  const run = async () => {
    setLoading(true);
    setHooks([]);
    setTitles([]);
    try {
      const response = await fetch('/api/hooks', {
        method: 'POST',
        body: JSON.stringify({ niche })
      });
      if (!response.ok || !response.body) throw new Error('Failed');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let csv = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        csv += decoder.decode(value, { stream: true });
      }
      setRaw(csv);
      const [hookSection, titleSection] = csv.split('\n\n');
      const rows = hookSection
        .trim()
        .split('\n')
        .slice(1)
        .map((line) => line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, '')))
        .filter((cells) => cells.length >= 4)
        .map((cells) => ({
          hook: cells[0],
          angle: cells[1],
          riskiness: cells[2],
          cold_audience_clarity: cells[3]
        }));
      setHooks(rows);
      const titleLines = titleSection?.split('\n').filter(Boolean) ?? [];
      setTitles(titleLines);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyAll = () => {
    if (!raw) return;
    void navigator.clipboard.writeText(raw);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-ember-50">Hook Lab</h1>
        <p className="mt-2 text-ember-50/70">20 hooks ranked by attention curves plus aligned titles.</p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!loading) void run();
        }}
        className="flex flex-col gap-4 rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember md:flex-row"
      >
        <Input value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="Faceless documentary channel" className="md:flex-1" />
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Generate'}
          </Button>
          <Button type="button" variant="ghost" onClick={copyAll} disabled={!raw}>
            Copy All
          </Button>
        </div>
      </form>
      <div className="space-y-6">
        {hooks.length > 0 && (
          <Table>
            <THead>
              <TR>
                <TH>Hook</TH>
                <TH>Angle</TH>
                <TH>Riskiness</TH>
                <TH>Cold Audience Clarity</TH>
              </TR>
            </THead>
            <TBody>
              {hooks.map((row, idx) => (
                <TR key={idx}>
                  <TD className="font-medium text-ember-50">{row.hook}</TD>
                  <TD>{row.angle}</TD>
                  <TD>{row.riskiness}</TD>
                  <TD>{row.cold_audience_clarity}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
        {titles.length > 0 && (
          <div className="rounded-3xl border border-ember-500/20 bg-black/30 p-6">
            <h2 className="font-display text-xl text-ember-50">Suggested Titles</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ember-50/80">
              {titles.map((title, idx) => (
                <li key={idx}>{title}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
