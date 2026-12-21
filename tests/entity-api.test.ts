import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app.js";

const server = createServer(createApp());
let baseUrl: string;

before(async () => {
  server.listen(0);
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  server.close();
  await once(server, "close");
});

async function postEntity(body: unknown) {
  return fetch(`${baseUrl}/entities`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("entity API", () => {
  it("creates active entities with unique server-owned identifiers and timestamps", async () => {
    const response = await postEntity({ name: "Accounts", createdBy: "alex" });
    assert.equal(response.status, 201);

    const entity = await response.json();
    const secondResponse = await postEntity({ name: "Contacts", createdBy: "sam" });
    const secondEntity = await secondResponse.json();

    assert.equal(entity.name, "Accounts");
    assert.equal(entity.status, "Active");
    assert.equal(entity.createdBy, "alex");
    assert.equal(entity.modifiedBy, "alex");
    assert.equal(entity.entityName, "Entity");
    assert.equal(entity.modifiedAt, entity.createdAt);
    assert.equal(typeof entity.id, "number");
    assert.match(entity.guid, /^[0-9a-f-]{36}$/i);
    assert.equal(Number.isNaN(Date.parse(entity.createdAt)), false);
    assert.notEqual(entity.id, secondEntity.id);
    assert.notEqual(entity.guid, secondEntity.guid);
  });

  it("applies method-specific validation and protects creation metadata", async () => {
    const missingCreatedBy = await postEntity({ name: "Missing audit user" });
    assert.equal(missingCreatedBy.status, 400);
    const validationError = await missingCreatedBy.json();
    assert.equal(validationError.error.message, "Validation failed");
    assert.equal(validationError.error.entityName, "ErrorMessage");
    assert.equal(validationError.error.key, "Validation failed");
    assert.ok(validationError.error.uiLabels.length >= 1);
    assert.equal(validationError.error.uiLabels[0].entityName, "UserMessage");
    assert.equal(validationError.error.uiLabels[0].key, "Validation failed");
    assert.equal(validationError.error.uiLabels[0].name, "Validation failed");
    assert.equal(validationError.error.uiLabels[0].languageCode, "en-US");
    assert.equal(validationError.error.uiLabels[0].countryCode, "US");

    const clientManagedDate = await postEntity({
      name: "Client date",
      createdBy: "alex",
      createdAt: "2000-01-01T00:00:00.000Z",
    });
    assert.equal(clientManagedDate.status, 400);
  });

  it("enforces case-insensitive unique names and requires modifiedBy for updates", async () => {
    const created = await postEntity({ name: "Unique", createdBy: "alex" });
    const entity = await created.json();

    const duplicate = await postEntity({ name: "unique", createdBy: "sam" });
    assert.equal(duplicate.status, 409);

    const missingModifier = await fetch(`${baseUrl}/entities/${entity.guid}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "Inactive" }),
    });
    assert.equal(missingModifier.status, 400);

    const updated = await fetch(`${baseUrl}/entities/${entity.guid}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "Inactive", modifiedBy: "sam" }),
    });
    const updatedEntity = await updated.json();
    assert.equal(updated.status, 200);
    assert.equal(updatedEntity.status, "Inactive");
    assert.equal(updatedEntity.modifiedBy, "sam");
    assert.equal(updatedEntity.createdAt, entity.createdAt);
    assert.equal(updatedEntity.createdBy, entity.createdBy);
    assert.equal(updatedEntity.guid, entity.guid);
  });

  it("requires a complete PUT payload and rejects empty patches", async () => {
    const created = await postEntity({ name: "Patchable", createdBy: "alex" });
    const entity = await created.json();

    const incompletePut = await fetch(`${baseUrl}/entities/${entity.guid}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Renamed", modifiedBy: "alex" }),
    });
    assert.equal(incompletePut.status, 400);

    const emptyPatch = await fetch(`${baseUrl}/entities/${entity.guid}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ modifiedBy: "alex" }),
    });
    assert.equal(emptyPatch.status, 400);

    const immutableDatePut = await fetch(`${baseUrl}/entities/${entity.guid}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Renamed",
        status: "Active",
        modifiedBy: "alex",
        createdAt: "2000-01-01T00:00:00.000Z",
      }),
    });
    assert.equal(immutableDatePut.status, 400);
  });
});
