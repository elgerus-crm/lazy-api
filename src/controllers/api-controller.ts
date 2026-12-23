import { Controller } from '@tsoa/runtime';

import type { IProblem } from '@api/model/metadata/general/problem.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { DataSourceError } from '@api/services/data/data-source.adapter.ts';

/** Error response, as described by the `Error` schema in `openapi.yaml`. */
export interface IErrorResponse {
  code: number;
  message: string;
  errors?: readonly IProblem[];
}

const HTTP_STATUS: Record<DataSourceError['code'], number> = {
  not_found: 404,
  invalid_data: 400,
  invalid_query: 400,
  conflict: 409,
  // These are mistakes in the tables or files of the server, not in the request.
  unknown_type: 500,
  storage_error: 500,
};

/** Turns the result of a service into a response. */
export abstract class ApiController extends Controller {
  protected respond<T extends object>(
    result: Result<T, DataSourceError>,
    successStatus = 200,
  ): T | IErrorResponse {
    if (result.isOk) {
      this.setStatus(successStatus);
      return result.data;
    }
    const { code, message, problems } = result.error;
    const status = HTTP_STATUS[code];
    this.setStatus(status);
    if (status < 500) {
      return { code: status, message, ...(problems === undefined ? {} : { errors: problems }) };
    }
    // WHY: storage messages contain file paths, which clients must not see.
    console.error(message);
    return { code: status, message: 'Internal server error' };
  }
}
