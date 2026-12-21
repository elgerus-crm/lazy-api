export const entityStatuses = ["Active", "Inactive"] as const;

export type EntityStatus = (typeof entityStatuses)[number];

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

export interface EntityInterface {
  readonly kind: "entity";
}

export class UiLabel implements EntityInterface {
  readonly kind = "entity" as const;
  readonly label: string;
  readonly languageCode: "en-US";
  readonly countryCode: "US";

  constructor(label: string) {
    this.label = label;
    this.languageCode = "en-US";
    this.countryCode = "US";
  }
}

export class ErrorMessage implements EntityInterface {
  readonly kind = "entity" as const;
  readonly message: string;
  readonly uiLabels: readonly [UiLabel, ...UiLabel[]];

  constructor(message: string, uiLabels?: readonly UiLabel[]) {
    this.message = message;
    this.uiLabels =
      uiLabels && uiLabels.length > 0
        ? (uiLabels as readonly [UiLabel, ...UiLabel[]])
        : [new UiLabel(message)];
  }
}
