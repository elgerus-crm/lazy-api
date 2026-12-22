// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from './entity.entity.metadata.ts';

export type ErrorAttributeName = EntityAttributeName | 'code' | 'message';

export interface IError {
  code: number;
  message: string;
}

export class ErrorEntity implements IError {
  code: number;
  message: string;

  constructor(data: IError) {
    this.code = data.code;
    this.message = data.message;
  }

  toJSON(): IError {
    return { ...this };
  }
}
