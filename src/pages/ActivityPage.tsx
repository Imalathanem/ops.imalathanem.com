import { formatDateTime } from '@/lib/format'
import { usePaged } from '@/lib/paged'
import type { ActivityItem } from '@/lib/types'
import { PageHeader } from '@/components/PageHeader'
import { LoadMore } from '@/components/LoadMore'
import { EmptyState } from '@/components/ui/empty-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function ActivityPage() {
  const activity = usePaged<ActivityItem>('/ops/activity', {}, 15_000)
  const rows = activity.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <>
      <PageHeader
        title="Aktivite"
        description="Tüm firmalardaki iş akışı, en yeniden eskiye."
      />
      {activity.isPending ? (
        <p className="text-sm text-muted-foreground">Yükleniyor…</p>
      ) : rows.length === 0 && !activity.error ? (
        <EmptyState title="Henüz aktivite yok" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Zaman</TableHead>
              <TableHead>Firma</TableHead>
              <TableHead>Kişi</TableHead>
              <TableHead>İşlem</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="whitespace-nowrap">{formatDateTime(item.at)}</TableCell>
                <TableCell>{item.organizationName ?? '—'}</TableCell>
                <TableCell>{item.actorName}</TableCell>
                <TableCell>
                  {item.summary}
                  {item.entityCode ? (
                    <span className="mono ml-1 text-xs text-muted-foreground">
                      {item.entityCode}
                    </span>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <LoadMore query={activity} />
    </>
  )
}
