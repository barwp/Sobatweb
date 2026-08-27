export class AppError extends Error {
  constructor(
    public status: 400 | 401 | 403 | 404 | 409 | 413 | 422 | 429 | 500,
    message: string,
    public errors?: Record<string, string>,
  ) {
    super(message)
  }
}
export const isDuplicateError = (e: unknown) =>
  typeof e === 'object' &&
  e !== null &&
  'code' in e &&
  (e as { code?: string }).code === 'ER_DUP_ENTRY'
