import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { JsonFileItemRepository } from "../src/infrastructure/json-file-item-repository.js";
import { createApiServer } from "../src/http/server.js";

describe("items API", () => {
  let directory: string;
  let repository: JsonFileItemRepository;
  let baseUrl: string;
  let server: Server;

  before(async () => {
    directory = await mkdtemp(path.join(os.tmpdir(), "lazy-api-test-"));
    repository = new JsonFileItemRepository(path.join(directory, "nested", "items.json"));
    server = createApiServer(repository);
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    server.close();
    await once(server, "close");
    await rm(directory, { recursive: true, force: true });
  });

  it("supports create, list, read, update, and delete", async () => {
    assert.deepEqual(await (await fetch(`${baseUrl}/items`)).json(), []);

    const createResponse = await fetch(`${baseUrl}/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "First item", description: "A test record" }),
    });
    assert.equal(createResponse.status, 201);
    const created = (await createResponse.json()) as {
      id: string;
      title: string;
      description: string;
      createdAt: string;
      updatedAt: string;
    };
    assert.equal(created.title, "First item");
    assert.equal(created.description, "A test record");
    assert.ok(created.id);
    assert.ok(created.createdAt);
    assert.equal(createResponse.headers.get("location"), `/items/${created.id}`);

    const listResponse = await fetch(`${baseUrl}/items`);
    assert.equal(listResponse.status, 200);
    assert.deepEqual(await listResponse.json(), [created]);

    const readResponse = await fetch(`${baseUrl}/items/${created.id}`);
    assert.equal(readResponse.status, 200);
    assert.deepEqual(await readResponse.json(), created);

    const updateResponse = await fetch(`${baseUrl}/items/${created.id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Updated item" }),
    });
    assert.equal(updateResponse.status, 200);
    const updated = (await updateResponse.json()) as typeof created;
    assert.equal(updated.title, "Updated item");
    assert.equal(updated.description, "");
    assert.equal(updated.id, created.id);
    assert.equal(updated.createdAt, created.createdAt);

    const deleteResponse = await fetch(`${baseUrl}/items/${created.id}`, {
      method: "DELETE",
    });
    assert.equal(deleteResponse.status, 204);
    assert.equal(await (await fetch(`${baseUrl}/items/${created.id}`)).status, 404);
  });

  it("rejects malformed or invalid item bodies", async () => {
    const malformed = await fetch(`${baseUrl}/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    });
    assert.equal(malformed.status, 400);

    const missingTitle = await fetch(`${baseUrl}/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "   " }),
    });
    assert.equal(missingTitle.status, 400);

    const unsupportedField = await fetch(`${baseUrl}/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Valid", extra: true }),
    });
    assert.equal(unsupportedField.status, 400);
  });

  it("persists data and serializes concurrent creates", async () => {
    const results = await Promise.all(
      Array.from({ length: 5 }, (_, index) =>
        repository.create({ title: `Item ${index}`, description: "" }),
      ),
    );
    assert.equal(results.length, 5);

    const reopenedRepository = new JsonFileItemRepository(
      path.join(directory, "nested", "items.json"),
    );
    const persistedItems = await reopenedRepository.list();
    assert.equal(persistedItems.length, 5);
    assert.deepEqual(
      new Set(persistedItems.map((item) => item.id)),
      new Set(results.map((item) => item.id)),
    );
  });
});
