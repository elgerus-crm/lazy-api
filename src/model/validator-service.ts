import type { EntityInterface } from "./entity-interface.js";
import type { ErrorMessage } from "./error-message.js";

export interface IValidatorService extends EntityInterface {
  validate(httpVerb: string, entity: EntityInterface): readonly ErrorMessage[];
}

export interface IValidator extends IValidatorService {}
