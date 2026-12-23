import { z } from 'zod';

const HookPayloadSchema = z.object({
  tool_response: z.object({ plan: z.string().min(1) }),
});

export interface IHookOutput {
  hookSpecificOutput: { hookEventName: 'PostToolUse'; additionalContext: string };
}

const MAX_SLUG_LENGTH = 60;

export function toSummaryPath(plan: string, date: Date): string {
  const title = /^#\s+(.+)$/m.exec(plan)?.[1] ?? 'plan';
  const slug = title
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, '');
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  return `docs/plans/${day}-${slug || 'plan'}.md`;
}

export function buildHookOutput(rawPayload: string, date: Date): IHookOutput {
  const payload = HookPayloadSchema.parse(JSON.parse(rawPayload));
  const summaryPath = toSummaryPath(payload.tool_response.plan, date);
  return {
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext:
        `The plan was approved. Before implementing it, write its summary to ${summaryPath}, ` +
        'following docs/plans/TEMPLATE.md. If this plan revises one that already has a summary ' +
        'in docs/plans, update that file instead. If the scope changes later, keep it current.',
    },
  };
}
