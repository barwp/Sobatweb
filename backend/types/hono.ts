export type Role = 'admin' | 'school'
export type AccountStatus = 'active' | 'suspended' | 'pending'
export type AuthUser = {
  id: number
  schoolId: number | null
  name: string
  email: string
  role: Role
  status: AccountStatus
  schoolStatus?: AccountStatus | null
  isProtected?: boolean
}
export type Variables = { user: AuthUser; requestId: string }
