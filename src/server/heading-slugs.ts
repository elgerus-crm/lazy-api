import type { Token } from 'marked';

/** Text of a heading without its formatting, for example without the marks around code. */
export function toPlainText(tokens: readonly Token[]): string {
  return tokens
    .map((token) => {
      if ('tokens' in token && token.tokens !== undefined) return toPlainText(token.tokens);
      if (token.type === 'html') return '';
      return 'text' in token ? String(token.text) : token.raw;
    })
    .join('');
}

/**
 * Returns a function that gives each heading of one document its address, by the rules of GitHub.
 * Headings with the same text get a number, so use a new function for each document.
 */
export function createSlugger(): (heading: string) => string {
  const used = new Set<string>();
  return (heading) => {
    const base = heading
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
      .replaceAll(' ', '-');
    let slug = base;
    for (let count = 1; used.has(slug); count += 1) slug = `${base}-${count}`;
    used.add(slug);
    return slug;
  };
}
