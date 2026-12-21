import type { EntityInterface } from "./entity-interface.js";
import type { ErrorMessage } from "./error-message.js";

export interface IValidatorService extends EntityInterface {
  Validate(httpVerb: string, entity: unknown): readonly ErrorMessage[];
  validate(httpVerb: string, entity: unknown): readonly ErrorMessage[];
}

export interface IValidator extends IValidatorService {}
