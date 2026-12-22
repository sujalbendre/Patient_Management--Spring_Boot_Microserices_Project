export type RecordValue = Record<string, unknown>
export type Branch = { branchId: string; branchName: string; hospitalId?: string }
export type Patient = RecordValue & {
  id: string
  name: string
  email: string
  address: string
  dateOfBirth: string
  branchId: string
  branchName: string
  doctorId: string
  nurseId: string
  admittedAt?: string
  dischargedAt?: string
}
