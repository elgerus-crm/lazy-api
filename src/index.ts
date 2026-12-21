import path from "node:path";
import { JsonFileItemRepository } from "./infrastructure/json-file-item-repository.js";
import { createApiServer } from "./http/server.js";

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "127.0.0.1";
const dataFile = process.env.DATA_FILE ?? path.resolve("data/items.json");

if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error("PORT must be an integer between 0 and 65535");
}

const server = createApiServer(new JsonFileItemRepository(dataFile));
server.listen(port, host, () => {
  console.log(`lazy-api listening on http://${host}:${port}`);
});

server.on("error", (error: Error) => {
  console.error("Unable to start lazy-api", error);
  process.exitCode = 1;
});
