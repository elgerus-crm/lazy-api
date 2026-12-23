import { readFile } from 'node:fs/promises';

import { describe, expect, it } from '@jest/globals';

import { updateToc } from './readme-toc.ts';

const README = `# Title

Introduction.

## Setup

\`\`\`bash
## not a heading
\`\`\`

### The \`src\` folder

#### Too deep

## API

### Setup
`;

const LINKS = `- [Setup](#setup)
  - [The src folder](#the-src-folder)
- [API](#api)
  - [Setup](#setup-1)
`;

describe('updateToc', () => {
  const updated = updateToc(README);

  it('adds the headings of two levels after the introduction', () => {
    expect(updated).toContain(`## Table of contents\n\n${LINKS}\n<!-- /toc -->\n\n## Setup\n`);
    expect(updated.startsWith('# Title\n\nIntroduction.\n\n<!-- toc -->\n')).toBe(true);
  });

  it('changes nothing else, and nothing at all the second time', () => {
    expect(updated.replace(/<!-- toc -->[\s\S]*<!-- \/toc -->\n\n/, '')).toBe(README);
    expect(updateToc(updated)).toBe(updated);
  });

  it('follows changed headings, and keeps its place', () => {
    const changed = updateToc(updated.replace('\n## API\n', () => '\n## Costs in $& [new]\n'));
    expect(changed).toContain('- [Costs in $& \\[new\\]](#costs-in--new)\n');
    expect(changed).not.toContain('(#api)');
    expect(changed.indexOf('<!-- toc -->')).toBe(updated.indexOf('<!-- toc -->'));
  });

  it('leaves a file without sections as it is', () => {
    expect(updateToc('# Title\n')).toBe('# Title\n');
  });

  it('does not guess where a table without its end stops', () => {
    expect(() => updateToc(updated.replace('<!-- /toc -->', ''))).toThrow('needs both');
  });
});

it('README.md has a current table of contents; if not, run "npm run docs:toc"', async () => {
  const readme = await readFile('README.md', 'utf8');
  expect(readme).toContain('## Table of contents');
  expect(updateToc(readme)).toBe(readme);
});
