export const normalizeEmail = (v: string) => v.trim().toLowerCase()
export const nullable = (v: string | null | undefined) => {
  const x = v?.trim()
  return x ? x : null
}
