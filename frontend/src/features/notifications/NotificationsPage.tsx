import { useMemo } from 'react'
import { useRequest } from '../../shared/hooks/useRequest'
import type { RecordValue } from '../../shared/types'
import { LoadingState, Notice, Page } from '../../shared/components/ui'
import { formatValue } from '../../shared/utils'

export function NotificationsPage() {
  const { data, error, loading } = useRequest<RecordValue[]>('/notifications')
  const notifications = useMemo(() => [...(data ?? [])].sort((a, b) => Date.parse(String(b.createdAt ?? '')) - Date.parse(String(a.createdAt ?? ''))), [data])
  return <Page title="Notifications">
    {error && <Notice error>{error}</Notice>}
    {loading ? <LoadingState>Loading notifications…</LoadingState> : error ? null : notifications.length === 0 ? <Notice>No notifications to show.</Notice> : (
      <ol className="space-y-4">{notifications.map((item, index) => <li key={`${String(item.relatedEntityId ?? index)}-${String(item.createdAt ?? '')}`} className="rounded-lg border border-border bg-surface p-5"><p className="font-medium">{String(item.type ?? 'Notification')}</p><p className="mt-1">{String(item.message ?? '')}</p><time className="mt-2 block text-sm text-muted">{formatValue(item.createdAt)}</time></li>)}</ol>
    )}
  </Page>
}
