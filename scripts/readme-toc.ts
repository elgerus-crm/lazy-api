import { Lexer } from 'marked';
import type { Token, Tokens } from 'marked';

import { createSlugger, toPlainText } from '../src/server/heading-slugs.ts';

const TITLE = 'Table of contents';
const START = '<!-- toc -->';
const END = '<!-- /toc -->';
const BLOCK = new RegExp(`${START}[\\s\\S]*?${END}`);

function isHeading(token: Token): token is Tokens.Heading {
  return token.type === 'heading';
}

function renderToc(headings: readonly Tokens.Heading[]): string {
  const slug = createSlugger();
  slug(TITLE);
  const lines = headings.flatMap(({ depth, tokens }) => {
    const text = toPlainText(tokens);
    // Every heading takes an address, also those that are not in the list.
    const address = slug(text);
    if (depth !== 2 && depth !== 3) return [];
    const label = text.replace(/[\\`*_[\]<>]/g, '\\$&');
    return [`${depth === 3 ? '  ' : ''}- [${label}](#${address})`];
  });
  const note = '<!-- Generated from the headings; run `npm run docs:toc`. -->';
  return [START, note, '', `## ${TITLE}`, '', ...lines, '', END].join('\n');
}

/**
 * Adds a table of contents with the headings of levels 2 and 3, or updates the one that is there.
 * A new one goes before the first heading of level 2.
 */
export function updateToc(markdown: string): string {
  const hasBlock = BLOCK.test(markdown);
  if (!hasBlock && (markdown.includes(START) || markdown.includes(END))) {
    throw new Error(`The table of contents needs both ${START} and ${END}, in this order`);
  }
  const tokens = new Lexer().lex(markdown.replace(BLOCK, ''));
  const headings = tokens.filter(isHeading);
  const first = tokens.findIndex((token) => isHeading(token) && token.depth === 2);
  if (first === -1) return markdown;

  const toc = renderToc(headings);
  // A function, because "$" has a meaning in a replacement text.
  if (hasBlock) return markdown.replace(BLOCK, () => toc);
  const position = tokens.slice(0, first).reduce((sum, { raw }) => sum + raw.length, 0);
  return `${markdown.slice(0, position)}${toc}\n\n${markdown.slice(position)}`;
}
