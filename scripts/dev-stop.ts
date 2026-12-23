import { execFileSync } from 'node:child_process';
import { readlinkSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

interface IProcessRow {
  pid: number;
  parentPid: number;
  command: string;
}

interface IProcessCwd {
  (pid: number): string | undefined;
}

const DEV_COMMANDS = [
  /concurrently(?:\s|$)/,
  /npm run dev(?:\s|$)/,
  /npm run dev:web(?:\s|$)/,
  /ng build --watch(?:\s|$)/,
  /ng serve(?:\s|$)/,
  /tsx watch src\/main\.ts(?:\s|$)/,
  /watch src\/main\.ts(?:\s|$)/,
  /node dist\/main\.js(?:\s|$)/,
  /wait-on http:\/\/localhost:3000(?:\s|$)/,
  /open-cli http:\/\/localhost:3000(?:\s|$)/,
] as const;

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return typeof error === 'object' && error !== null && 'code' in error;
}

export function isDevCommand(command: string): boolean {
  return DEV_COMMANDS.some((pattern) => pattern.test(command));
}

export function parseProcessRows(output: string): IProcessRow[] {
  const rows: IProcessRow[] = [];
  for (const line of output.split('\n')) {
    const match = line.trim().match(/^(\d+)\s+(\d+)\s+(.+)$/);
    if (match === null) continue;
    rows.push({
      pid: Number(match[1]),
      parentPid: Number(match[2]),
      command: match[3] ?? '',
    });
  }
  return rows;
}

function readProcessCwd(pid: number): string | undefined {
  try {
    return path.resolve(readlinkSync(`/proc/${pid}/cwd`));
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') return undefined;
    throw error;
  }
}

export function findDevPids(
  rows: readonly IProcessRow[],
  rootDirectory: string,
  readCwd: IProcessCwd = readProcessCwd,
): number[] {
  const root = path.resolve(rootDirectory);
  return rows
    .filter((row) => isDevCommand(row.command) && readCwd(row.pid) === root)
    .map((row) => row.pid);
}

function getProcessRows(): IProcessRow[] {
  const output = execFileSync('ps', ['-eo', 'pid=,ppid=,args='], { encoding: 'utf8' });
  return parseProcessRows(output);
}

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (isNodeError(error) && error.code === 'ESRCH') return false;
    throw error;
  }
}

function kill(pid: number, signal: NodeJS.Signals): void {
  try {
    process.kill(pid, signal);
  } catch (error) {
    if (isNodeError(error) && error.code === 'ESRCH') return;
    throw error;
  }
}

/** Stops this repository's development server and web build/watch processes. */
export async function stopDevProcesses(rootDirectory: string): Promise<number[]> {
  const pids = findDevPids(getProcessRows(), rootDirectory);
  if (pids.length === 0) return [];

  for (const pid of pids) kill(pid, 'SIGTERM');
  await new Promise<void>((resolve) => setTimeout(resolve, 750));
  for (const pid of pids) {
    if (isAlive(pid)) kill(pid, 'SIGKILL');
  }
  return pids;
}

const rootDirectory = path.resolve(import.meta.dirname, '..');
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pids = await stopDevProcesses(rootDirectory);
  console.log(
    pids.length === 0 ? 'No local dev processes found.' : `Stopped PIDs: ${pids.join(', ')}`,
  );
}
