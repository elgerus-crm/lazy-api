export const entityStatuses = ["Active", "Inactive"] as const;

export type EntityStatus = (typeof entityStatuses)[number];

export interface EntityInterface {
  kind: "entity";
}

export interface Entity {
  id: number;
  guid: string;
  name: string;
  status: EntityStatus;
  createdAt: string;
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
