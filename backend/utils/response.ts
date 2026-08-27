export const ok = (data: unknown = {}, message = 'Data berhasil diambil') => ({
  success: true,
  message,
  data,
})
export const fail = (message: string, errors?: unknown) => ({
  success: false,
  message,
  ...(errors ? { errors } : {}),
})
