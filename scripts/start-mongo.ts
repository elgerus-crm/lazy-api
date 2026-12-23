import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { connect } from 'node:net';
import { homedir } from 'node:os';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import { MongoBinary } from 'mongodb-memory-server-core/lib/util/MongoBinary.js';

import { readSettings } from '../src/settings.ts';
import { readLocalPort } from './local-mongo.ts';

/** Starts the MongoDB of the tests for development, but with a folder that keeps the records. */
const FOLDER = path.resolve(import.meta.dirname, '../data/mongodb');
const LOG_FILE = path.join(FOLDER, 'mongod.log');

function isListening(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect(port, '127.0.0.1');
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });
}

async function main(): Promise<void> {
  const port = readLocalPort(readSettings().MONGODB_URL);
  if (await isListening(port)) {
    throw new Error(`Port ${port} is already in use. MongoDB is probably running already.`);
  }
  await mkdir(FOLDER, { recursive: true });
  const downloadDir =
    process.env.MONGOMS_DOWNLOAD_DIR ?? path.join(homedir(), '.cache/mongodb-binaries');
  const program = await MongoBinary.getPath({ downloadDir });
  const options = ['--dbpath', FOLDER, '--port', String(port), '--bind_ip', '127.0.0.1'];
  const mongo = spawn(program, [...options, '--logpath', LOG_FILE, '--logappend'], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  let hasEnded = false;
  mongo.once('error', (error) => {
    hasEnded = true;
    console.error(error.message);
    process.exitCode = 1;
  });
  mongo.once('exit', (code) => {
    hasEnded = true;
    if (code === 0) console.log('MongoDB has stopped');
    else console.error(`MongoDB ended with an error; see ${LOG_FILE}`);
    process.exitCode = code ?? 1;
  });
  // MongoDB saves everything before it ends, so this script waits for it.
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => mongo.kill());

  while (!hasEnded && !(await isListening(port))) await wait(100);
  if (!hasEnded) {
    console.log(`MongoDB is running on port ${port}, with its records in ${FOLDER}`);
    console.log('Leave this terminal open. Ctrl+C stops it.');
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
