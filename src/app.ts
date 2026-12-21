import { randomUUID } from "node:crypto";
import express, { type ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import type { Entity } from "./model/entity.js";
import { ErrorMessage } from "./model/error-message.js";
import { entityRequestSchemas } from "./validation.js";

function normalizedName(name: string): string {
  return name.toLocaleLowerCase("en");
}

function validationDetails(error: ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    error: new ErrorMessage(issue.message),
  }));
}

function sendError(
  response: express.Response,
  status: number,
  message: string,
) {
  response.status(status).json({ error: new ErrorMessage(message) });
}

export function createApp() {
  const app = express();
  const entities = new Map<string, Entity>();
  let nextId = 1;

  app.use(express.json());

  app.get("/entities", (_request, response) => {
    response.json([...entities.values()]);
  });

  app.get("/entities/:guid", (request, response) => {
    const entity = entities.get(request.params.guid);
    if (!entity) {
      sendError(response, 404, "Entity not found");
      return;
    }

    response.json(entity);
  });

  app.post("/entities", (request, response) => {
    const parsed = entityRequestSchemas.POST.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({
        error: new ErrorMessage("Validation failed"),
        details: validationDetails(parsed.error),
      });
      return;
    }

    const input = parsed.data;
    const duplicate = [...entities.values()].some(
      (entity) => normalizedName(entity.name) === normalizedName(input.name),
    );
    if (duplicate) {
      sendError(response, 409, "Entity name already exists");
      return;
    }

    const timestamp = new Date().toISOString();
    const entity: Entity = {
      entityName: "Entity",
      id: String(nextId++),
      guid: randomUUID(),
      name: input.name,
      status: input.status ?? "Active",
      createdAt: timestamp,
      modifiedAt: timestamp,
      createdBy: input.createdBy,
      modifiedBy: input.createdBy,
    };
    entities.set(entity.guid, entity);
    response.status(201).location(`/entities/${entity.guid}`).json(entity);
  });

  app.put("/entities/:guid", (request, response) => {
    const parsed = entityRequestSchemas.PUT.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({
        error: new ErrorMessage("Validation failed"),
        details: validationDetails(parsed.error),
      });
      return;
    }

    const existing = entities.get(request.params.guid);
    if (!existing) {
      sendError(response, 404, "Entity not found");
      return;
    }

    const input = parsed.data;
    const duplicate = [...entities.values()].some(
      (entity) =>
        entity.guid !== existing.guid &&
        normalizedName(entity.name) === normalizedName(input.name),
    );
    if (duplicate) {
      sendError(response, 409, "Entity name already exists");
      return;
    }

    const updated: Entity = {
      ...existing,
      name: input.name,
      status: input.status,
      modifiedAt: new Date().toISOString(),
      modifiedBy: input.modifiedBy,
    };
    entities.set(updated.guid, updated);
    response.json(updated);
  });

  app.patch("/entities/:guid", (request, response) => {
    const parsed = entityRequestSchemas.PATCH.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({
        error: new ErrorMessage("Validation failed"),
        details: validationDetails(parsed.error),
      });
      return;
    }

    const existing = entities.get(request.params.guid);
    if (!existing) {
      sendError(response, 404, "Entity not found");
      return;
    }

    const input = parsed.data;
    const name = input.name ?? existing.name;
    const duplicate = [...entities.values()].some(
      (entity) =>
        entity.guid !== existing.guid &&
        normalizedName(entity.name) === normalizedName(name),
    );
    if (duplicate) {
      sendError(response, 409, "Entity name already exists");
      return;
    }

    const updated: Entity = {
      ...existing,
      name,
      status: input.status ?? existing.status,
      modifiedAt: new Date().toISOString(),
      modifiedBy: input.modifiedBy,
    };
    entities.set(updated.guid, updated);
    response.json(updated);
  });

  app.delete("/entities/:guid", (request, response) => {
    if (!entities.delete(request.params.guid)) {
      sendError(response, 404, "Entity not found");
      return;
    }

    response.status(204).end();
  });

  const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
    if (error instanceof SyntaxError && "status" in error && error.status === 400) {
      sendError(response, 400, "Malformed JSON request body");
      return;
    }
    next(error);
  };
  app.use(errorHandler);

  return app;
}
