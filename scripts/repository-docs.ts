import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

/** Folder of the copies. It holds nothing else, so it is replaced as a whole. */
export const REPOSITORY_DOCS = 'docs/repository';

/** `docs` is the documentation itself, and the Markdown in `templates` is input for a generator. */
const EXCLUDED_FOLDERS = ['docs/', 'templates/'];

const LINK = /(\]\()([^)\s]+)/g;
const EXTERNAL = /^(?:[a-z][a-z\d+.-]*:|\/|#)/i;

export interface IRepositoryDoc {
  /** Path from the root of the repository. */
  source: string;
  /** Path of the copy, also from the root of the repository. */
  target: string;
  content: string;
}

/** WHY: web servers do not serve hidden folders, so `.github` becomes `github`. */
function toTarget(source: string): string {
  return path.posix.join(REPOSITORY_DOCS, source.replace(/(^|\/)\./g, '$1'));
}

/** Changes relative links so that they still work from the folder of the copy. */
function moveLinks(content: string, source: string, sources: readonly string[]): string {
  const folder = path.posix.dirname(toTarget(source));
  return content.replace(LINK, (link: string, start: string, address: string) => {
    if (EXTERNAL.test(address)) return link;
    const [file = '', ...anchor] = address.split(/(?=#)/);
    const linked = path.posix.join(path.posix.dirname(source), file);
    const target = sources.includes(linked) ? toTarget(linked) : linked;
    return `${start}${path.posix.relative(folder, target)}${anchor.join('')}`;
  });
}

/** Lists the Markdown files of the repository that belong in the copy. Ignored files are left out. */
export function findRepositoryDocs(root: string): string[] {
  const args = ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', '*.md'];
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter((file) => file !== '' && !EXCLUDED_FOLDERS.some((folder) => file.startsWith(folder)))
    .filter((file) => existsSync(path.join(root, file)))
    .sort();
}

export async function renderRepositoryDocs(
  root: string,
  sources: readonly string[],
): Promise<IRepositoryDoc[]> {
  return Promise.all(
    sources.map(async (source) => {
      const content = moveLinks(await readFile(path.join(root, source), 'utf8'), source, sources);
      // The note is at the end, because some files must start with their front matter.
      const note = `<!-- Copy of ${source}. Do not edit it; run \`npm run docs:repository\`. -->`;
      return { source, target: toTarget(source), content: `${content.trimEnd()}\n\n${note}\n` };
    }),
  );
}

export async function writeRepositoryDocs(
  root: string,
  docs: readonly IRepositoryDoc[],
): Promise<void> {
  await rm(path.join(root, REPOSITORY_DOCS), { recursive: true, force: true });
  for (const { target, content } of docs) {
    const file = path.join(root, target);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  }
}
