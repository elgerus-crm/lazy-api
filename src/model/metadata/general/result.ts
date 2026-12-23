/** Expected failure of a service or repository. */
export interface IAppError<Code extends string = string> {
  code: Code;
  message: string;
  details?: unknown;
}

/** Outcome of an operation that can fail in an expected way, so callers must handle both cases. */
export type Result<T, E = IAppError> = { isOk: true; data: T } | { isOk: false; error: E };
