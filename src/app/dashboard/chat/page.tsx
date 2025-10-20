'use client';

import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Textarea } from '../../../components/ui/textarea';
import CardMetric from '../../../components/CardMetric';
import { Loader2 } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: { index: number; source?: string | null; topic?: string | null }[];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const nextMessages: Message[] = [...messages, { role: 'user', content: input }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ messages: nextMessages })
      });

      if (!response.ok || !response.body) {
        setLoading(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantContent += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last && last.role === 'assistant') {
            updated[updated.length - 1] = { ...last, content: assistantContent };
          }
          return updated;
        });
      }

      const sourcesHeader = response.headers.get('x-sources');
      const sources = sourcesHeader ? (JSON.parse(sourcesHeader) as Message['sources']) : undefined;

      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === 'assistant') {
          updated[updated.length - 1] = { ...last, sources };
        }
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-ember-50">CreatorCashX RAG Chat</h1>
        <p className="mt-2 text-ember-50/70">Interrogate the vault. Each response is grounded in uploaded sources.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-3xl border border-ember-500/20 bg-black/30 p-6 shadow-ember">
          <div className="space-y-4">
            {messages.map((message, idx) => (
              <div key={idx} className="rounded-2xl border border-ember-500/10 bg-black/40 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-ember-50/60">{message.role === 'user' ? 'You' : 'CreatorCashX'}</p>
                <p className="mt-2 whitespace-pre-wrap text-ember-50/90">{message.content}</p>
                {message.sources && (
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-ember-50/60">
                    {message.sources.map((source) => (
                      <span key={source.index} className="rounded-full border border-ember-500/40 px-3 py-1">
                        {source.index}. {source.source ?? 'Unknown'} — {source.topic ?? 'General'}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!loading) {
                void sendMessage();
              }
            }}
            className="rounded-3xl border border-ember-500/20 bg-black/30 p-4 shadow-ember"
          >
            <Textarea
              rows={6}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about monetization loops, faceless workflows, or anything in the CreatorCashX vault."
            />
            <Button type="submit" disabled={loading} className="mt-4 w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send'}
            </Button>
          </form>
          <CardMetric title="Context Coverage" value={messages.length ? 'Dynamic' : 'Waiting'} hint="Sources are ranked via semantic recall + MMR for diversity." />
        </div>
      </div>
    </div>
  );
}
