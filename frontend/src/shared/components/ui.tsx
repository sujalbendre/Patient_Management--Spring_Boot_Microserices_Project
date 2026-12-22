import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import type { RecordValue } from '../types'
import { formatValue } from '../utils'

export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {children}
    </section>
  )
}

export function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <p role={error ? 'alert' : 'status'} className={`rounded-lg border p-3 ${error ? 'border-danger bg-danger/10 text-foreground' : 'border-border bg-surface text-muted'}`}>{children}</p>
}

export function LoadingState({ children }: { children: ReactNode }) {
  return <p className="py-4 text-sm text-muted" role="status">{children}</p>
}

export function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="grid gap-2">
      <span className="font-medium">{label}</span>
      <input {...props} className="rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
    </label>
  )
}

export function TextAreaField({ label, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="grid gap-2">
      <span className="font-medium">{label}</span>
      <textarea {...props} className="rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
    </label>
  )
}

export function SubmitButton({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return <button disabled={disabled} className="rounded-lg bg-primary px-4 py-2 font-medium text-on-primary transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50">{children}</button>
}

export function DataTable({ rows, columns, empty = 'No records found.', renderCell }: {
  rows: RecordValue[]
  columns: string[]
  empty?: string
  renderCell?: (row: RecordValue, column: string) => ReactNode
}) {
  if (rows.length === 0) return <p className="rounded-lg border border-border bg-surface p-6 text-center text-muted">{empty}</p>
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
      <table className="w-full border-collapse text-left">
        <thead><tr>{columns.map((column) => <th className="border-b border-border p-3 text-xs font-semibold uppercase tracking-wide text-muted" key={column}>{column.replace(/([A-Z])/g, ' $1')}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, index) => (
            <tr className="transition-colors hover:bg-background/70" key={String(row.id ?? row.branchId ?? row.doctorId ?? row.nurseId ?? row.medicineId ?? index)}>
              {columns.map((column) => <td className="border-b border-border p-3 last:border-b-0" key={column}>{renderCell ? renderCell(row, column) : formatValue(row[column])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
