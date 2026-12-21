import type { EntityInterface } from "./entity-interface.js";
import type { IValidatorService } from "./validator-service.js";

export interface UserMessage extends EntityInterface, IValidatorService {
  entityName: "UserMessage";
  key: string;
  name: string;
  languageCode: "en-US";
  countryCode: "US";
}

export class UserMessage implements UserMessage {
  entityName = "UserMessage" as const;
  key: string;
  name: string;
  languageCode = "en-US" as const;
  countryCode = "US" as const;

  constructor(key: string) {
    this.key = key;
    this.name = key;
  }

  Validate(_httpVerb: string, _entity: unknown): readonly [] {
    return [];
  }

  validate(httpVerb: string, entity: unknown): readonly [] {
    return this.Validate(httpVerb, entity);
  }
}

export { UserMessage as UiLabel };
