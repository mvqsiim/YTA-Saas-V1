import { describe, it, expect } from 'vitest';
import { chunkText, composeContextPrompt } from '../src/lib/rag';

describe('chunkText', () => {
  it('splits text into overlapping windows', () => {
    const text = Array.from({ length: 2000 }, (_, i) => `word${i}`).join(' ');
    const chunks = chunkText(text, { chunkSize: 200, overlap: 20 });
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0].split(' ').length).toBeLessThanOrEqual(200);
    expect(chunks[1].split(' ')[0]).toBe(chunks[0].split(' ')[180]);
  });
});

describe('composeContextPrompt', () => {
  it('embeds metadata and content', () => {
    const prompt = composeContextPrompt([
      {
        id: '1',
        content: 'CreatorCashX focuses on monetization loops.',
        metadata: { source: 'Guide', topic: 'Monetization', stance: 'Authoritative' },
        embedding: []
      }
    ]);
    expect(prompt).toContain('Source: Guide');
    expect(prompt).toContain('Monetization');
    expect(prompt).toContain('CreatorCashX focuses on monetization loops.');
  });
});
