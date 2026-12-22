import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { useRequest } from '../../shared/hooks/useRequest'
import type { Branch, Patient, RecordValue } from '../../shared/types'
import { DataTable, Field, LoadingState, Notice, Page, SubmitButton, TextAreaField } from '../../shared/components/ui'
import { formatValue, getError } from '../../shared/utils'

export function PatientsPage() {
  const { data: patients, error, loading } = useRequest<Patient[]>('/api/patients')
  return <Page title="Patients">
    <Link to="/patients/new" className="inline-block rounded-lg bg-primary px-4 py-2 font-medium text-on-primary hover:bg-primary-hover">Register patient</Link>
    {error && <Notice error>{error}</Notice>}
    {loading ? <LoadingState>Loading patients…</LoadingState> : patients && <DataTable
      rows={patients}
      columns={['name', 'email', 'branchName', 'admittedAt', 'details']}
      empty="No patients registered yet."
      renderCell={(row, column) => column === 'details'
        ? <Link className="font-medium text-primary underline-offset-4 hover:underline" to={`/patients/${String(row.id)}`}>Open</Link>
        : formatValue(row[column])}
    />}
  </Page>
}

export function PatientRegistrationPage() {
  const navigate = useNavigate()
  const { data: branches, error: branchesError, loading: branchesLoading } = useRequest<Branch[]>('/api/patients/form-data/branches')
  const [branchId, setBranchId] = useState('')
  const { data: doctors, error: doctorsError, loading: doctorsLoading } = useRequest<RecordValue[]>(branchId ? `/api/patients/form-data/branches/${branchId}/doctors` : '')
  const { data: nurses, error: nursesError, loading: nursesLoading } = useRequest<RecordValue[]>(branchId ? `/api/patients/form-data/branches/${branchId}/nurses` : '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const selectedBranch = (branches ?? []).find((branch) => branch.branchId === branchId)
    setBusy(true)
    setError('')
    try {
      const patient = await api.post<Patient>('/api/patients', {
        name: data.get('name'),
        email: data.get('email'),
        address: data.get('address'),
        dateOfBirth: data.get('dateOfBirth'),
        branchId,
        branchName: selectedBranch?.branchName ?? '',
        doctorId: data.get('doctorId'),
        nurseId: data.get('nurseId'),
      })
      navigate(`/patients/${patient.id}`)
    } catch (reason) {
      setError(getError(reason))
    } finally {
      setBusy(false)
    }
  }
  return <Page title="Register patient">
    {error && <Notice error>{error}</Notice>}
    {branchesError && <Notice error>{branchesError}</Notice>}
    {doctorsError && <Notice error>{doctorsError}</Notice>}
    {nursesError && <Notice error>{nursesError}</Notice>}
    <form className="grid max-w-xl gap-4 rounded-lg border border-border bg-surface p-5" onSubmit={submit}>
      <Field label="Name" name="name" required />
      <Field label="Email" name="email" type="email" required />
      <TextAreaField label="Address" name="address" required rows={2} />
      <Field label="Date of birth" name="dateOfBirth" type="date" required />
      <label className="grid gap-2"><span className="font-medium">Branch</span><select name="branchId" value={branchId} onChange={(event) => setBranchId(event.target.value)} required disabled={branchesLoading || Boolean(branchesError) || (branches ?? []).length === 0}><option value="">{branchesLoading ? 'Loading branches…' : (branches ?? []).length === 0 ? 'No branches available' : 'Select a branch'}</option>{(branches ?? []).map((branch) => <option key={branch.branchId} value={branch.branchId}>{branch.branchName}</option>)}</select></label>
      <label className="grid gap-2"><span className="font-medium">Doctor</span><select name="doctorId" required disabled={!branchId || doctorsLoading || Boolean(doctorsError) || (doctors ?? []).length === 0}><option value="">{doctorsLoading ? 'Loading doctors…' : doctorsError ? 'Doctors could not be loaded' : (doctors ?? []).length === 0 && branchId ? 'No doctors available for this branch' : 'Select a doctor'}</option>{(doctors ?? []).map((doctor) => <option key={String(doctor.doctorId ?? doctor.id)} value={String(doctor.doctorId ?? doctor.id)}>{String(doctor.name)}</option>)}</select></label>
      <label className="grid gap-2"><span className="font-medium">Nurse</span><select name="nurseId" required disabled={!branchId || nursesLoading || Boolean(nursesError) || (nurses ?? []).length === 0}><option value="">{nursesLoading ? 'Loading nurses…' : nursesError ? 'Nurses could not be loaded' : (nurses ?? []).length === 0 && branchId ? 'No nurses available for this branch' : 'Select a nurse'}</option>{(nurses ?? []).map((nurse) => <option key={String(nurse.nurseId ?? nurse.id)} value={String(nurse.nurseId ?? nurse.id)}>{String(nurse.name)}</option>)}</select></label>
      <SubmitButton disabled={busy}>{busy ? 'Registering…' : 'Register patient'}</SubmitButton>
    </form>
  </Page>
}

export function PatientDetailPage() {
  const { patientId = '' } = useParams()
  const location = useLocation()
  const tab = location.pathname.endsWith('/billing') ? 'billing' : 'medicines'
  const { data: patient, error, loading, setData: setPatient } = useRequest<Patient>(`/api/patients/${patientId}`)
  const { data: medicines, error: medicineError, loading: medicinesLoading, setData: setMedicines } = useRequest<RecordValue[]>(`/api/patients/${patientId}/medicines`)
  const { data: bills, error: billError, loading: billsLoading, setData: setBills } = useRequest<RecordValue[]>(`/billing/patient/${patientId}`)
  const [medicineMessage, setMedicineMessage] = useState('')
  const [medicineMessageIsError, setMedicineMessageIsError] = useState(false)
  const [medicineBusy, setMedicineBusy] = useState(false)
  const [dischargeBusy, setDischargeBusy] = useState(false)
  const [dischargeError, setDischargeError] = useState('')
  const submitMedicine = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setMedicineBusy(true)
    try {
      const medicine = await api.post<RecordValue>(`/api/patients/${patientId}/medicines`, {
        name: data.get('name'),
        dosage: data.get('dosage'),
        frequency: data.get('frequency'),
        startDate: data.get('startDate'),
        endDate: data.get('endDate') || null,
        notes: data.get('notes') || null,
      })
      setMedicines([...(medicines ?? []), medicine])
      setMedicineMessage('Medicine added.')
      setMedicineMessageIsError(false)
      form.reset()
    } catch (reason) {
      setMedicineMessage(getError(reason))
      setMedicineMessageIsError(true)
    } finally {
      setMedicineBusy(false)
    }
  }
  const discharge = async () => {
    setDischargeBusy(true)
    setDischargeError('')
    try {
      setPatient(await api.patch<Patient>(`/api/patients/${patientId}/discharge`))
    } catch (reason) {
      setDischargeError(getError(reason))
    } finally {
      setDischargeBusy(false)
    }
  }
  if (loading) return <Page title="Patient details"><LoadingState>Loading patient…</LoadingState></Page>
  if (error || !patient) return <Page title="Patient details"><Notice error>{error || 'Patient not found.'}</Notice></Page>
  return <Page title={patient.name}>
    <dl className="grid gap-3 rounded-lg border border-border bg-surface p-5 sm:grid-cols-2">
      <dt className="font-medium">Email</dt><dd>{patient.email}</dd><dt className="font-medium">Address</dt><dd>{patient.address}</dd><dt className="font-medium">Date of birth</dt><dd>{patient.dateOfBirth}</dd><dt className="font-medium">Branch</dt><dd>{patient.branchName}</dd><dt className="font-medium">Admitted</dt><dd>{formatValue(patient.admittedAt)}</dd><dt className="font-medium">Discharged</dt><dd>{formatValue(patient.dischargedAt)}</dd>
    </dl>
    {dischargeError && <Notice error>{dischargeError}</Notice>}
    {!patient.dischargedAt && <button type="button" className="rounded-lg border border-border bg-soft px-4 py-2 text-primary transition hover:border-primary disabled:opacity-50" onClick={() => void discharge()} disabled={dischargeBusy}>{dischargeBusy ? 'Discharging…' : 'Discharge patient'}</button>}
    <nav className="flex gap-5 border-b border-border">
      <Link to={`/patients/${patientId}/medicines`} className={`pb-2 ${tab === 'medicines' ? 'border-b-2 border-primary font-medium text-foreground' : 'text-muted'}`}>Medicines</Link>
      <Link to={`/patients/${patientId}/billing`} className={`pb-2 ${tab === 'billing' ? 'border-b-2 border-primary font-medium text-foreground' : 'text-muted'}`}>Billing</Link>
    </nav>
    {tab === 'medicines' ? <>
      {medicineError && <Notice error>{medicineError}</Notice>}
      {medicinesLoading ? <LoadingState>Loading medicines…</LoadingState> : medicines && <DataTable rows={medicines} empty="No medicines have been prescribed yet." columns={['name', 'dosage', 'frequency', 'startDate', 'endDate', 'notes']} />}
      {medicineMessage && <Notice error={medicineMessageIsError}>{medicineMessage}</Notice>}
      <details className="rounded-lg border border-border bg-surface p-4"><summary className="cursor-pointer font-medium">Add medicine</summary>
        <form className="mt-4 grid max-w-xl gap-3" onSubmit={(event) => void submitMedicine(event)}>
          <Field label="Name" name="name" required /><Field label="Dosage" name="dosage" required /><Field label="Frequency" name="frequency" required /><Field label="Start date" name="startDate" type="date" required /><Field label="End date" name="endDate" type="date" /><TextAreaField label="Notes" name="notes" rows={2} /><SubmitButton disabled={medicineBusy}>{medicineBusy ? 'Adding medicine…' : 'Add medicine'}</SubmitButton>
        </form>
      </details>
    </> : <>
      {billError && <Notice error>{billError}</Notice>}
      {billsLoading ? <LoadingState>Loading billing…</LoadingState> : bills && bills.length === 0 ? <Notice>No billing records for this patient.</Notice> : bills && (
        <div className="space-y-4">{bills.map((bill) => <BillingRecord key={String(bill.billingId)} bill={bill} onUpdated={(updated) => setBills((currentBills) => (currentBills ?? []).map((current) => current.billingId === updated.billingId ? updated : current))} />)}</div>
      )}
    </>}
  </Page>
}

function BillingRecord({ bill, onUpdated }: { bill: RecordValue; onUpdated: (bill: RecordValue) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const billingId = String(bill.billingId)
  const paid = String(bill.status).toUpperCase() === 'PAID'

  const update = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const updated = await api.put<RecordValue>(`/billing/${billingId}`, {
        consultationFee: data.get('consultationFee'),
        roomCharges: data.get('roomCharges'),
        medicineCharges: data.get('medicineCharges'),
        otherCharges: data.get('otherCharges'),
      })
      onUpdated(updated)
    } catch (reason) {
      setError(getError(reason))
    } finally {
      setBusy(false)
    }
  }

  const markPaid = async () => {
    setBusy(true)
    setError('')
    try {
      onUpdated(await api.patch<RecordValue>(`/billing/${billingId}/pay`))
    } catch (reason) {
      setError(getError(reason))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-4 rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-semibold">Billing record</h3>
          <p className="mt-1 text-xs text-muted">{billingId}</p>
        </div>
        <p className="text-sm text-muted">Status: {String(bill.status ?? '—')} · Total: {formatValue(bill.totalFees)}</p>
      </div>
      <p className="text-sm text-muted">Created {formatValue(bill.createdAt)} · Updated {formatValue(bill.updatedAt)}</p>
      {error && <Notice error>{error}</Notice>}
      <form key={String(bill.updatedAt ?? '')} className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => void update(event)}>
        {(['consultationFee', 'roomCharges', 'medicineCharges', 'otherCharges'] as const).map((field) => (
          <Field key={field} label={field.replace(/([A-Z])/g, ' $1')} name={field} type="number" min="0" step="0.01" required defaultValue={String(bill[field] ?? 0)} />
        ))}
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <SubmitButton disabled={busy}>{busy ? 'Saving…' : 'Update billing'}</SubmitButton>
          {!paid && <button type="button" className="rounded-lg bg-accent px-4 py-2 font-medium text-on-primary transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" onClick={() => void markPaid()} disabled={busy}>{busy ? 'Updating…' : 'Mark as paid'}</button>}
        </div>
      </form>
    </section>
  )
}
