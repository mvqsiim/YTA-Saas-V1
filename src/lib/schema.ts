import { z } from 'zod';

export const ScriptRequestSchema = z.object({
  niche: z.string().min(2),
  goal: z.string().min(2),
  assets: z.string().optional(),
  minutes: z.number().min(5).max(20),
  projectId: z.string().optional(),
  projectName: z.string().optional()
});

export const HooksRequestSchema = z.object({
  niche: z.string().min(2),
  projectId: z.string().optional()
});

export const ThumbsRequestSchema = z.object({
  niche: z.string().min(2),
  projectId: z.string().optional()
});

export const PlanRequestSchema = z.object({
  niche: z.string().min(2),
  region: z.enum(['EU', 'US']).default('EU'),
  projectId: z.string().optional()
});

export type ScriptRequest = z.infer<typeof ScriptRequestSchema>;
export type HooksRequest = z.infer<typeof HooksRequestSchema>;
export type ThumbsRequest = z.infer<typeof ThumbsRequestSchema>;
export type PlanRequest = z.infer<typeof PlanRequestSchema>;
export const ChatRequestSchema = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant', 'system']), content: z.string().min(1) })).min(1),
  projectId: z.string().optional()
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

