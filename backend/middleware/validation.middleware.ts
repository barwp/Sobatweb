import { zValidator } from '@hono/zod-validator'
import type { z } from 'zod'

export type ValidationErrors = Record<string, string>

type ValidationIssueSource = {
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>
}

export const validationErrors = (error: ValidationIssueSource): ValidationErrors => {
  const errors: ValidationErrors = {}

  for (const issue of error.issues) {
    const field = issue.path.map(String).join('.') || 'request'
    if (!errors[field]) errors[field] = issue.message
  }

  return errors
}

export const jsonValidator = <T extends z.ZodType>(schema: T, message = 'Data tidak valid') =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          success: false as const,
          message,
          errors: validationErrors(result.error),
        },
        400,
      )
    }
  })
