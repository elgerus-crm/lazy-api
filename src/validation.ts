import { z } from "zod";
import { entityStatuses } from "./model/entity.js";
import type { ErrorMessage } from "./model/error-message.js";

export interface IValidatorService {
  Validate(httpVerb: string, entity: unknown): readonly ErrorMessage[];
}

export interface IValidator extends IValidatorService {}

const name = z.string().trim().min(1).max(200);
const userName = z.string().trim().min(1).max(200);
const status = z.enum(entityStatuses);

export const entityRequestSchemas = {
  POST: z.object({
    name,
    createdBy: userName,
    status: status.optional(),
  }).strict(),
  PUT: z.object({
    name,
    status,
    modifiedBy: userName,
  }).strict(),
  PATCH: z.object({
    name: name.optional(),
    status: status.optional(),
    modifiedBy: userName,
  }).strict().refine(
    (input) => input.name !== undefined || input.status !== undefined,
    { message: "At least one of name or status must be provided" },
  ),
} as const;
