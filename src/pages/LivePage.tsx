import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { formatDateTime, formatRelative, ROLE_LABELS } from '@/lib/format'
import type { LiveSession } from '@/lib/types'
import { PageHeader } from '@/components/PageHeader'
import { FormError } from '@/components/FormError'
import { EmptyState } from '@/components/ui/empty-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function LivePage() {
  const live = useQuery({
    queryKey: ['ops', 'live'],
    queryFn: async () =>
      (await api.get<{ items: LiveSession[] }>('/ops/live')).data.items,
    refetchInterval: 10_000,
  })

  return (
    <>
      <PageHeader
        title="Canlı"
        description="Son 15 dakikada etkin açık oturumlar. 10 sn'de bir yenilenir."
      />
      <FormError error={live.error} />
      {live.isPending ? (
        <p className="text-sm text-muted-foreground">Yükleniyor…</p>
      ) : live.data?.length === 0 ? (
        <EmptyState title="Şu an çevrimiçi kimse yok" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kullanıcı</TableHead>
              <TableHead>Firma</TableHead>
              <TableHead>Cihaz</TableHead>
              <TableHead>IP</TableHead>
              <TableHead>Son etkinlik</TableHead>
              <TableHead>Giriş</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {live.data?.map((session) => (
              <TableRow key={session.sessionId}>
                <TableCell>
                  <div className="font-medium">{session.userName}</div>
                  <div className="text-xs text-muted-foreground">
                    {session.role ? (ROLE_LABELS[session.role] ?? session.role) : '—'}
                  </div>
                </TableCell>
                <TableCell>{session.organizationName ?? '—'}</TableCell>
                <TableCell>{session.device}</TableCell>
                <TableCell className="mono text-xs">{session.ip}</TableCell>
                <TableCell>{formatRelative(session.lastUsedAt)}</TableCell>
                <TableCell>{formatDateTime(session.signedInAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  )
}
