import type { EntityInterface } from "./entity-interface.js";
import type { IValidatorService } from "./validator-service.js";
import { UserMessage } from "./user-message.js";

export interface ErrorMessage extends EntityInterface, IValidatorService {
  entityName: "ErrorMessage";
  key: string;
  message: string;
  uiLabels: readonly [UserMessage, ...UserMessage[]];
}

export class ErrorMessage implements ErrorMessage {
  entityName = "ErrorMessage" as const;
  key: string;
  message: string;
  uiLabels: readonly [UserMessage, ...UserMessage[]];

  constructor(
    message: string,
    uiLabelsOrKey?: readonly UserMessage[] | string,
    uiLabels?: readonly UserMessage[],
  ) {
    this.message = message;
    this.key =
      typeof uiLabelsOrKey === "string" ? uiLabelsOrKey : message;

    const labels =
      typeof uiLabelsOrKey === "string" ? uiLabels : uiLabelsOrKey;
    this.uiLabels =
      labels && labels.length > 0
        ? (labels as readonly [UserMessage, ...UserMessage[]])
        : [new UserMessage(message)];
  }

  Validate(_httpVerb: string, _entity: unknown): readonly [] {
    return [];
  }

  validate(httpVerb: string, entity: unknown): readonly [] {
    return this.Validate(httpVerb, entity);
  }
}
