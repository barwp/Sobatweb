import type { AccountStatus, Role } from './hono'
export interface UserRow {
  id: number
  school_id: number | null
  name: string
  email: string
  password: string
  role: Role
  status: AccountStatus
  is_protected: number
  school_status: AccountStatus | null
}
export interface RefreshTokenRow {
  id: number
  user_id: number
  token_hash: string
  expires_at: Date
  revoked_at: Date | null
}
export interface RequestMeta {
  ip: string
  userAgent: string
  requestId: string
}
export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}
export interface ApiSuccess<T> {
  success: true
  message: string
  data: T
}
export interface ApiFailure {
  success: false
  message: string
  errors?: Record<string, string[]>
  requestId?: string
}
