import { describe, expect, it } from '@jest/globals';

import { buildHookOutput, toSummaryPath } from './plan-summary.ts';

const date = new Date(2026, 0, 5);

describe('toSummaryPath', () => {
  it('builds a dated kebab-case path from the plan title', () => {
    expect(toSummaryPath('intro\n\n# Añadir API: v2!\n\n## Context', date)).toBe(
      'docs/plans/2026-01-05-anadir-api-v2.md',
    );
  });

  it.each(['no heading', '# ???'])('falls back to a generic name for %j', (plan) => {
    expect(toSummaryPath(plan, date)).toBe('docs/plans/2026-01-05-plan.md');
  });

  it('keeps titles from escaping the plans directory', () => {
    expect(toSummaryPath('# ../../etc/passwd', date)).toBe('docs/plans/2026-01-05-etc-passwd.md');
  });

  it('limits the length without leaving a trailing dash', () => {
    const summaryPath = toSummaryPath(`# ${'a'.repeat(59)} long title`, date);
    expect(summaryPath).toBe(`docs/plans/2026-01-05-${'a'.repeat(59)}.md`);
  });
});

describe('buildHookOutput', () => {
  it('asks for the summary at the expected path', () => {
    const output = buildHookOutput(JSON.stringify({ tool_response: { plan: '# My plan' } }), date);
    expect(output.hookSpecificOutput.hookEventName).toBe('PostToolUse');
    expect(output.hookSpecificOutput.additionalContext).toContain(
      'docs/plans/2026-01-05-my-plan.md',
    );
  });

  it('rejects a payload without a plan', () => {
    expect(() => buildHookOutput('{"tool_response":{}}', date)).toThrow();
  });
});
