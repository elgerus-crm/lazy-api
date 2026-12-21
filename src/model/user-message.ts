import type { EntityInterface } from "./entity.js";

export interface UserMessage extends EntityInterface {
  kind: "entity";
  label: string;
  languageCode: "en-US";
  countryCode: "US";
}

export class UserMessage implements UserMessage {
  kind = "entity" as const;
  label: string;
  languageCode = "en-US" as const;
  countryCode = "US" as const;

  constructor(label: string) {
    this.label = label;
  }
}

export { UserMessage as UiLabel };
