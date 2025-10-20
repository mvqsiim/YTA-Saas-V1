import { describe, it, expect } from 'vitest';
import { loadPrompt } from '../src/lib/prompts';

describe('loadPrompt', () => {
  it('loads prompt file contents', async () => {
    const prompt = await loadPrompt('scriptSystem');
    expect(prompt).toContain('You are CreatorCashX');
  });

  it('memoizes repeated reads', async () => {
    const first = await loadPrompt('hookLab');
    const second = await loadPrompt('hookLab');
    expect(second).toBe(first);
  });
});
