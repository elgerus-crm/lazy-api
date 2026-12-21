import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { ItemInput } from "../domain/item.js";
import type { ItemRepository } from "../application/item-repository.js";

const MAX_BODY_BYTES = 1024 * 1024;

class HttpError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
  ) {
    super(message);
  }
}

export function createApiServer(repository: ItemRepository): Server {
  return createServer((request, response) => {
    void handleRequest(request, response, repository).catch((error: unknown) => {
      if (error instanceof HttpError) {
        if (!response.headersSent) {
          sendJson(response, error.statusCode, { error: error.message });
        }
        return;
      }

      console.error("Request failed", error);
      if (!response.headersSent) {
        sendJson(response, 500, { error: "Internal server error" });
      } else {
        response.destroy(error instanceof Error ? error : undefined);
      }
    });
  });
}

async function handleRequest(
  request: IncomingMessage,
  response: ServerResponse,
  repository: ItemRepository,
): Promise<void> {
  const url = new URL(request.url ?? "/", "http://localhost");
  const segments = url.pathname.split("/").filter(Boolean).map(decodePathSegment);

  if (segments.length === 1 && segments[0] === "health") {
    if (request.method !== "GET") {
      sendMethodNotAllowed(response, ["GET"]);
      return;
    }
    sendJson(response, 200, { status: "ok" });
    return;
  }

  if (segments[0] !== "items") {
    sendJson(response, 404, { error: "Not found" });
    return;
  }

  if (segments.length === 1) {
    await handleCollectionRequest(request, response, repository);
    return;
  }

  if (segments.length === 2 && segments[1]) {
    await handleItemRequest(request, response, repository, segments[1]);
    return;
  }

  sendJson(response, 404, { error: "Not found" });
}

async function handleCollectionRequest(
  request: IncomingMessage,
  response: ServerResponse,
  repository: ItemRepository,
): Promise<void> {
  if (request.method === "GET") {
    sendJson(response, 200, await repository.list());
    return;
  }

  if (request.method === "POST") {
    const input = await readItemInput(request);
    const item = await repository.create(input);
    response.setHeader("Location", `/items/${encodeURIComponent(item.id)}`);
    sendJson(response, 201, item);
    return;
  }

  sendMethodNotAllowed(response, ["GET", "POST"]);
}

async function handleItemRequest(
  request: IncomingMessage,
  response: ServerResponse,
  repository: ItemRepository,
  id: string,
): Promise<void> {
  if (request.method === "GET") {
    const item = await repository.findById(id);
    if (!item) {
      sendJson(response, 404, { error: "Item not found" });
      return;
    }
    sendJson(response, 200, item);
    return;
  }

  if (request.method === "PUT") {
    const input = await readItemInput(request);
    const item = await repository.update(id, input);
    if (!item) {
      sendJson(response, 404, { error: "Item not found" });
      return;
    }
    sendJson(response, 200, item);
    return;
  }

  if (request.method === "DELETE") {
    const deleted = await repository.delete(id);
    if (!deleted) {
      sendJson(response, 404, { error: "Item not found" });
      return;
    }
    response.writeHead(204).end();
    return;
  }

  sendMethodNotAllowed(response, ["GET", "PUT", "DELETE"]);
}

async function readItemInput(request: IncomingMessage): Promise<ItemInput> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buffer.length;
    if (totalBytes > MAX_BODY_BYTES) {
      request.resume();
      throw new HttpError(413, "Request body is too large");
    }
    chunks.push(buffer);
  }

  let value: unknown;
  try {
    value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Request body must be valid JSON");
  }

  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }

  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => key !== "title" && key !== "description")) {
    throw new HttpError(400, "Request body contains unsupported fields");
  }
  if (typeof body.title !== "string" || body.title.trim().length === 0) {
    throw new HttpError(400, "title must be a non-empty string");
  }
  if (body.description !== undefined && typeof body.description !== "string") {
    throw new HttpError(400, "description must be a string");
  }

  return {
    title: body.title.trim(),
    description: typeof body.description === "string" ? body.description : "",
  };
}

function decodePathSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    throw new HttpError(400, "Path contains invalid encoding");
  }
}

function sendMethodNotAllowed(response: ServerResponse, methods: string[]): void {
  response.setHeader("Allow", methods.join(", "));
  sendJson(response, 405, { error: "Method not allowed" });
}

function sendJson(response: ServerResponse, statusCode: number, body: unknown): void {
  const payload = Buffer.from(JSON.stringify(body));
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": payload.length,
  });
  response.end(payload);
}
