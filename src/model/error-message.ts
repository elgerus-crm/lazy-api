import type { EntityInterface } from "./entity.js";
import { UserMessage } from "./user-message.js";

export interface ErrorMessage extends EntityInterface {
  kind: "entity";
  message: string;
  uiLabels: readonly [UserMessage, ...UserMessage[]];
}

export class ErrorMessage implements ErrorMessage {
  kind = "entity" as const;
  message: string;
  uiLabels: readonly [UserMessage, ...UserMessage[]];

  constructor(message: string, uiLabels?: readonly UserMessage[]) {
    this.message = message;
    this.uiLabels =
      uiLabels && uiLabels.length > 0
        ? (uiLabels as readonly [UserMessage, ...UserMessage[]])
        : [new UserMessage(message)];
  }
}
