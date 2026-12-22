import path from 'node:path';

import ts from 'typescript';

export type AliasPaths = Record<string, string[]>;

export interface IResolveOptions {
  /** Folder that holds the sources; its contents are compiled to the root of `outDir`. */
  sourceDir: string;
  outDir: string;
  /** `compilerOptions.paths` from `tsconfig.json`, with absolute targets. */
  paths: AliasPaths;
}

/** Returns the source file an alias refers to, or undefined if the specifier is not an alias. */
function resolveSource(specifier: string, paths: AliasPaths): string | undefined {
  const matches = Object.entries(paths).flatMap(([pattern, [target]]) => {
    const [prefix = '', suffix = ''] = pattern.split('*');
    const isMatch =
      specifier.startsWith(prefix) &&
      specifier.endsWith(suffix) &&
      specifier.length >= prefix.length + suffix.length;
    if (!isMatch || target === undefined) return [];
    const wildcard = specifier.slice(prefix.length, specifier.length - suffix.length);
    return [{ prefix, source: target.replace('*', () => wildcard) }];
  });
  // TypeScript also prefers the longest prefix and, if equal, the first entry.
  return matches.sort((left, right) => right.prefix.length - left.prefix.length)[0]?.source;
}

/** Replaces the aliases in the imports of a compiled file with relative paths. */
export function resolveAliases(
  content: string,
  filePath: string,
  { sourceDir, outDir, paths }: IResolveOptions,
): string {
  return ts
    .preProcessFile(content)
    .importedFiles.sort((left, right) => right.pos - left.pos)
    .reduce((text, { fileName, pos }) => {
      const source = resolveSource(fileName, paths);
      if (source === undefined) return text;
      const output = path.join(outDir, path.relative(sourceDir, source));
      const relative = path
        .relative(path.dirname(filePath), output)
        .replaceAll(path.sep, '/')
        .replace(/\.ts$/, '.js');
      const specifier = relative.startsWith('.') ? relative : `./${relative}`;
      const start = text.indexOf(fileName, pos);
      return text.slice(0, start) + specifier + text.slice(start + fileName.length);
    }, content);
}

/** Reads the aliases from a TypeScript configuration file, following `extends`. */
export function readResolveOptions(configPath: string): IResolveOptions {
  const file = ts.readConfigFile(configPath, (name) => ts.sys.readFile(name));
  if (file.error) {
    throw new Error(ts.flattenDiagnosticMessageText(file.error.messageText, '\n'));
  }
  const config: unknown = file.config;
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, path.dirname(configPath));
  const { rootDir, outDir, paths = {}, pathsBasePath } = options;
  if (rootDir === undefined || outDir === undefined) {
    throw new Error(`rootDir and outDir are required in ${configPath}`);
  }
  // `paths` are relative to the file that declares them, which may be an extended one.
  const base = typeof pathsBasePath === 'string' ? pathsBasePath : path.dirname(configPath);
  return {
    sourceDir: rootDir,
    outDir,
    paths: Object.fromEntries(
      Object.entries(paths).map(([alias, targets]) => [
        alias,
        targets.map((target) => path.resolve(base, target)),
      ]),
    ),
  };
}
