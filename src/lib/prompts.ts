import { readFile } from 'fs/promises';
import path from 'path';

const cache = new Map<string, string>();

export async function loadPrompt(name: string) {
  if (cache.has(name)) {
    return cache.get(name)!;
  }
  const promptPath = path.join(process.cwd(), 'src', 'lib', 'prompts', `${name}.txt`);
  const prompt = await readFile(promptPath, 'utf8');
  cache.set(name, prompt);
  return prompt;
}
