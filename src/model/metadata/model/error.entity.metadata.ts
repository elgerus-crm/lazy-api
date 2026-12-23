import type { IProblem } from '@api/model/metadata/general/problem.ts';
import type { EntityAttributeName } from './entity.entity.metadata.ts';

export type ErrorAttributeName = EntityAttributeName | 'code' | 'message' | 'errors';

export interface IError {
  code: number;
  message: string;
  errors?: IProblem[];
}

export class ErrorEntity implements IError {
  code: number;
  message: string;
  errors?: IProblem[];

  constructor(data: IError) {
    this.code = data.code;
    this.message = data.message;
    this.errors = data.errors;
  }

  toJSON(): IError {
    return { ...this };
  }
}
