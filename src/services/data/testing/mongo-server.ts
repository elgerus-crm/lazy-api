import path from 'node:path';
import { homedir } from 'node:os';

import { MongoMemoryServer } from 'mongodb-memory-server-core';

/** The first start downloads MongoDB, which can take some minutes. */
export const MONGO_START_TIMEOUT = 600_000;

/** A MongoDB for one spec. It keeps its data in a temporary folder, and `stop` removes it. */
export function startMongo(): Promise<MongoMemoryServer> {
  const downloadDir =
    process.env.MONGOMS_DOWNLOAD_DIR ?? path.join(homedir(), '.cache/mongodb-binaries');
  return MongoMemoryServer.create({ binary: { downloadDir } });
}
