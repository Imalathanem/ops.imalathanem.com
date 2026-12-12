import { formatDateTime } from '@/lib/format'
import { usePaged } from '@/lib/paged'
import type { OpsAuditItem } from '@/lib/types'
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

export function AuditPage() {
  const audit = usePaged<OpsAuditItem>('/ops/audit')
  const rows = audit.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <>
      <PageHeader
        title="İşlem kaydı"
        description="Ops üzerinden yapılan girişler ve değişiklikler."
      />
      {audit.isPending ? (
        <p className="text-sm text-muted-foreground">Yükleniyor…</p>
      ) : rows.length === 0 && !audit.error ? (
        <EmptyState title="Kayıt yok" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Zaman</TableHead>
              <TableHead>İşlem</TableHead>
              <TableHead>Özet</TableHead>
              <TableHead>IP</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="whitespace-nowrap">{formatDateTime(item.at)}</TableCell>
                <TableCell className="mono text-xs">{item.action}</TableCell>
                <TableCell>{item.summary}</TableCell>
                <TableCell className="mono text-xs">{item.ip}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <LoadMore query={audit} />
    </>
  )
}
