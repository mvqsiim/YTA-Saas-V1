'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from './ui/button';

interface CodeBlockProps {
  content: string;
  language?: string;
}

export default function CodeBlock({ content, language = 'json' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="relative rounded-2xl border border-ember-500/20 bg-black/60 p-4 font-mono text-xs text-ember-50 shadow-inner shadow-black/60">
      <div className="mb-2 flex items-center justify-between text-ember-50/50">
        <span className="uppercase tracking-[0.3em]">{language}</span>
        <Button size="sm" variant="ghost" onClick={onCopy}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap text-ember-50/80">{content}</pre>
    </div>
  );
}
