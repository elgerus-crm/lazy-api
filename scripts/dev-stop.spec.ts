import { describe, expect, it } from '@jest/globals';

import { findDevPids, isDevCommand, parseProcessRows } from './dev-stop.ts';

describe('dev-stop', () => {
  it.each([
    'concurrently --kill-others-on-fail',
    'npm run dev',
    'npm run dev:web',
    'ng build --watch --configuration development',
    'ng serve --open',
    'tsx watch src/main.ts',
    'node dist/main.js',
    'wait-on http://localhost:3000',
    'open-cli http://localhost:3000',
  ])('recognizes %s', (command) => {
    expect(isDevCommand(command)).toBe(true);
  });

  it('does not recognize the stop command', () => {
    expect(isDevCommand('npm run dev:stop')).toBe(false);
  });

  it('parses process rows', () => {
    expect(parseProcessRows(' 12  1 node dist/main.js\nbad\n')).toEqual([
      { pid: 12, parentPid: 1, command: 'node dist/main.js' },
    ]);
  });

  it('selects only repository-local development processes', () => {
    const rows = parseProcessRows(
      '10 1 node dist/main.js\n11 1 node dist/main.js\n12 1 node scripts/dev-stop.ts\n',
    );
    const pids = findDevPids(rows, '/repo', (pid) => (pid === 10 ? '/repo' : '/other'));

    expect(pids).toEqual([10]);
  });
});
