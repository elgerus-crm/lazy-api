export const entityStatuses = ["Active", "Inactive"] as const;

export type EntityStatus = (typeof entityStatuses)[number];

import type { EntityInterface } from "./entity-interface.js";

export type { EntityInterface } from "./entity-interface.js";

export interface Entity extends EntityInterface {
  entityName: "Entity";
  id: string;
  guid: string;
  name: string;
  status: EntityStatus;
  createdAt: string;
  modifiedAt: string;
  createdBy: string;
  modifiedBy: string;
}

export interface CreateEntityInput {
  name: string;
  createdBy: string;
  status?: EntityStatus;
}

export interface ReplaceEntityInput {
  name: string;
  status: EntityStatus;
  modifiedBy: string;
}

export interface PatchEntityInput {
  name?: string;
  status?: EntityStatus;
  modifiedBy: string;
}
