/** Something wrong in the data of a user, as the `errors` of `Error` in `openapi.yaml`. */
export interface IProblem {
  /** Field that the user should correct; left out if the whole entity is wrong. */
  field?: string;
  message: string;
}

/** One line that clients can show, such as `email: Invalid email address`. */
export function describeProblems(problems: readonly IProblem[]): string {
  return problems
    .map(({ field, message }) => (field === undefined ? message : `${field}: ${message}`))
    .join('; ');
}
