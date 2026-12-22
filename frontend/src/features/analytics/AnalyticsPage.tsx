import { useState } from 'react'
import { useRequest } from '../../shared/hooks/useRequest'
import type { RecordValue } from '../../shared/types'
import { DataTable, Field, LoadingState, Notice, Page } from '../../shared/components/ui'
import { formatValue } from '../../shared/utils'

export function MetricCards({ data }: { data: RecordValue }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {Object.entries(data).map(([label, value]) => <div key={label} className="rounded-lg border border-border bg-surface p-5"><p className="capitalize text-muted">{label.replace(/([A-Z])/g, ' $1')}</p><p className="mt-2 text-xl font-semibold">{formatValue(value)}</p></div>)}
  </div>
}

export function TrendChart({ rows, valueKey, title }: { rows: RecordValue[]; valueKey: string; title: string }) {
  const values = rows.map((row) => Number(row[valueKey] ?? 0))
  const max = Math.max(1, ...values)
  const points = values.map((value, index) => `${values.length < 2 ? 10 : 10 + index * 280 / (values.length - 1)},${110 - value * 90 / max}`).join(' ')
  return <section className="rounded-lg border border-border bg-surface p-5">
    <h3 className="mb-3 font-medium">{title}</h3>
    {values.length === 0 ? <p className="py-4 text-sm text-muted">No trend data available for this selection.</p> : <svg viewBox="0 0 300 120" className="h-40 w-full" role="img" aria-label={title}>
      <line x1="10" y1="110" x2="290" y2="110" stroke="currentColor" />
      <polyline fill="none" stroke="var(--color-primary)" strokeWidth="3" points={points} />
      {values.map((value, index) => <circle key={index} cx={values.length < 2 ? 10 : 10 + index * 280 / (values.length - 1)} cy={110 - value * 90 / max} r="3" fill="var(--color-primary)"><title>{String(value)}</title></circle>)}
    </svg>}
  </section>
}

export function AnalyticsPage() {
  const { data: overview, error: overviewError, loading: overviewLoading } = useRequest<RecordValue>('/analytics/overview')
  const { data: branches, error: branchError, loading: branchesLoading } = useRequest<RecordValue[]>('/analytics/branches')
  const { data: doctors, error: doctorError, loading: doctorsLoading } = useRequest<RecordValue[]>('/analytics/doctors/workload')
  const { data: nurses, error: nurseError, loading: nursesLoading } = useRequest<RecordValue[]>('/analytics/nurses/workload')
  const [branchId, setBranchId] = useState('')
  const [from, setFrom] = useState(() => `${new Date().getFullYear()}-01-01`)
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10))
  const query = `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
  const { data: trends, error: trendsError, loading: trendsLoading } = useRequest<RecordValue[]>(branchId ? `/analytics/branches/${branchId}/trends?${query}` : '')
  const { data: billing, error: billingError, loading: billingLoading } = useRequest<RecordValue>(branchId ? `/analytics/billing/health?branchId=${branchId}&${query}` : '')
  const { data: stay, error: stayError, loading: stayLoading } = useRequest<RecordValue>(branchId ? `/analytics/branches/${branchId}/length-of-stay?${query}` : '')
  const issues = [overviewError, branchError, doctorError, nurseError, trendsError, billingError, stayError].filter(Boolean)
  return <Page title="Analytics">
    {issues.map((issue, index) => <Notice key={index} error>{issue}</Notice>)}
    {overviewLoading ? <LoadingState>Loading overview…</LoadingState> : overview && <MetricCards data={overview} />}
    <h2 className="text-xl font-semibold">Branch comparison</h2>
    {branchesLoading ? <LoadingState>Loading branch comparison…</LoadingState> : branches && <DataTable rows={branches} empty="No branch data available." columns={['branchName', 'doctorCount', 'nurseCount', 'activePatientCount', 'totalPatientsHandled', 'revenueCollected', 'pendingAmount']} />}
    <h2 className="text-xl font-semibold">Workload</h2>
    <div className="grid gap-4 lg:grid-cols-2"><div><h3 className="mb-2 font-medium">Doctors</h3>{doctorsLoading ? <LoadingState>Loading workload…</LoadingState> : doctors && <DataTable rows={doctors} empty="No doctor workload data." columns={['staffName', 'activePatientCount', 'totalPatientsHandled']} />}</div><div><h3 className="mb-2 font-medium">Nurses</h3>{nursesLoading ? <LoadingState>Loading workload…</LoadingState> : nurses && <DataTable rows={nurses} empty="No nurse workload data." columns={['staffName', 'activePatientCount', 'totalPatientsHandled']} />}</div></div>
    <section className="space-y-4 rounded-lg border border-border bg-surface p-5">
      <h2 className="text-xl font-semibold">Branch trends and health</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-2"><span>Branch</span><select value={branchId} onChange={(event) => setBranchId(event.target.value)}><option value="">Select a branch</option>{(branches ?? []).map((branch) => <option key={String(branch.branchId)} value={String(branch.branchId)}>{String(branch.branchName)}</option>)}</select></label>
        <Field label="From" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <Field label="To" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
      </div>
      {branchId && <>
        {trendsLoading ? <LoadingState>Loading branch trends…</LoadingState> : trends && <div className="grid gap-4 lg:grid-cols-2"><TrendChart rows={trends} valueKey="patientsAdmitted" title="Patients admitted" /><TrendChart rows={trends} valueKey="revenueCollected" title="Revenue collected" /></div>}
        <div className="grid gap-4 lg:grid-cols-2"><section><h3 className="mb-2 font-medium">Billing health</h3>{billingLoading ? <LoadingState>Loading billing health…</LoadingState> : billing && <MetricCards data={billing} />}</section><section><h3 className="mb-2 font-medium">Length of stay</h3>{stayLoading ? <LoadingState>Loading length of stay…</LoadingState> : stay && <MetricCards data={stay} />}</section></div>
      </>}
    </section>
  </Page>
}
