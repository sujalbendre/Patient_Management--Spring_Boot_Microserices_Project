import { useState, type FormEvent } from 'react'
import { api } from '../../api'
import { useRequest } from '../../shared/hooks/useRequest'
import type { Branch, RecordValue } from '../../shared/types'
import { DataTable, Field, LoadingState, Notice, Page, SubmitButton } from '../../shared/components/ui'
import { formatValue, getError } from '../../shared/utils'

export function StaffPage({ kind }: { kind: 'doctors' | 'nurses' }) {
  const title = kind === 'doctors' ? 'Doctors' : 'Nurses'
  const { data: rows, error, loading, setData } = useRequest<RecordValue[]>(`/${kind}`)
  const { data: branches, error: branchesError, loading: branchesLoading } = useRequest<Branch[]>('/branches')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const payload: RecordValue = {
      branchId: data.get('branchId'),
      name: data.get('name'),
      email: data.get('email') || null,
      phone: data.get('phone') || null,
    }
    if (kind === 'doctors') payload.specialization = data.get('specialization')
    setBusy(true)
    setMessage('')
    try {
      const created = await api.post<RecordValue>(`/${kind}`, payload)
      setData([...(rows ?? []), created])
      form.reset()
    } catch (reason) {
      setMessage(getError(reason))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Page title={title}>
      {error && <Notice error>{error}</Notice>}
      {loading ? <LoadingState>Loading {title.toLowerCase()}…</LoadingState> : rows && <DataTable rows={rows} empty={`No ${title.toLowerCase()} registered yet.`} columns={kind === 'doctors' ? ['name', 'specialization', 'email', 'phone', 'branchName'] : ['name', 'email', 'phone', 'branchName']} />}
      <details className="rounded-lg border border-border bg-surface p-4">
        <summary className="cursor-pointer font-medium">Add {kind === 'doctors' ? 'doctor' : 'nurse'}</summary>
        {message && <Notice error>{message}</Notice>}
        {branchesError && <Notice error>{branchesError}</Notice>}
        <form className="mt-4 grid max-w-xl gap-3" onSubmit={submit}>
          <label className="grid gap-2"><span className="font-medium">Branch</span><select name="branchId" required disabled={branchesLoading || Boolean(branchesError) || (branches ?? []).length === 0}><option value="">{branchesLoading ? 'Loading branches…' : (branches ?? []).length === 0 ? 'No branches available' : 'Select a branch'}</option>{(branches ?? []).map((branch) => <option key={branch.branchId} value={branch.branchId}>{branch.branchName}</option>)}</select></label>
          <Field label="Name" name="name" required />
          {kind === 'doctors' && <Field label="Specialization" name="specialization" required />}
          <Field label="Email" name="email" type="email" />
          <Field label="Phone" name="phone" type="tel" />
          <SubmitButton disabled={busy}>{busy ? 'Saving…' : `Add ${kind === 'doctors' ? 'doctor' : 'nurse'}`}</SubmitButton>
        </form>
      </details>
    </Page>
  )
}

export function BranchesPage() {
  const { data: rows, error, loading, setData } = useRequest<RecordValue[]>('/branches')
  const { data: hospitals, error: hospitalsError, loading: hospitalsLoading } = useRequest<RecordValue[]>('/hospitals')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const hospital = hospitals?.[0]
  const hospitalId = hospital?.hospitalId == null ? '' : String(hospital.hospitalId)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!hospitalId) return
    const form = event.currentTarget
    const data = new FormData(form)
    setFormError('')
    setMessage('')
    setBusy(true)
    try {
      const created = await api.post<RecordValue>('/branches', {
        hospitalId,
        branchName: data.get('branchName'),
        address: data.get('address'),
        city: data.get('city') || null,
        state: data.get('state') || null,
        country: data.get('country') || null,
        postalCode: data.get('postalCode') || null,
        phone: data.get('phone') || null,
      })
      setData([...(rows ?? []), created])
      setMessage('Branch created.')
      form.reset()
    } catch (reason) {
      setFormError(getError(reason))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Page title="Branches">
      {error && <Notice error>{error}</Notice>}
      {hospitalsError && <Notice error>{hospitalsError}</Notice>}
      {message && <Notice>{message}</Notice>}
      {formError && <Notice error>{formError}</Notice>}
      {loading ? <LoadingState>Loading branches…</LoadingState> : rows && <DataTable rows={rows} empty="No branches have been created yet." columns={['branchName', 'address', 'city', 'state', 'country', 'phone']} />}
      <details className="rounded-lg border border-border bg-surface p-4">
        <summary className="cursor-pointer font-medium">Add branch</summary>
        <form className="mt-4 grid max-w-xl gap-3" onSubmit={(event) => void submit(event)}>
          <p className="text-sm text-muted">{hospitalsLoading ? 'Loading hospital…' : hospitalsError ? 'The hospital could not be loaded.' : hospital ? `Branch will be added to ${String(hospital.name ?? 'your hospital')}.` : 'No hospital is available to assign this branch to.'}</p>
          <Field label="Branch name" name="branchName" required />
          <Field label="Address" name="address" required />
          <Field label="City" name="city" />
          <Field label="State" name="state" />
          <Field label="Country" name="country" />
          <Field label="Postal code" name="postalCode" />
          <Field label="Phone" name="phone" />
          <SubmitButton disabled={busy || hospitalsLoading || !hospitalId}>{busy ? 'Creating branch…' : 'Add branch'}</SubmitButton>
        </form>
      </details>
    </Page>
  )
}

export function InviteCodePage() {
  const [code, setCode] = useState<{ code: string; expiresAt: string } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const generate = async () => {
    setBusy(true)
    setError('')
    try {
      setCode(await api.post('/auth/v1/invite-code'))
    } catch (reason) {
      setError(getError(reason))
    } finally {
      setBusy(false)
    }
  }
  return <Page title="Invite Code">
    <p>Generate a staff invite code. Generating a new code deactivates the previous code.</p>
    <button className="rounded-lg border border-border bg-soft px-4 py-2 transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-50" onClick={() => void generate()} disabled={busy}>{busy ? 'Generating…' : 'Generate invite code'}</button>
    {error && <Notice error>{error}</Notice>}
    {code && <div className="rounded-lg border border-border bg-surface p-4"><p className="font-medium">Current code</p><p className="my-2 font-mono text-xl">{code.code}</p><p className="text-sm text-muted">Expires: {formatValue(code.expiresAt)}</p></div>}
  </Page>
}
