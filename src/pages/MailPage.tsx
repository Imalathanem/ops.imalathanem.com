import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import {
  MAIL_STATUS_LABELS,
  MAIL_STATUS_TONES,
  MAIL_TYPE_LABELS,
  SUPPRESSION_REASON_LABELS,
} from '@/lib/mail'
import { usePaged } from '@/lib/paged'
import type {
  MailDetail,
  MailListItem,
  MailStatus,
  MailSummary,
  MailSuppression,
} from '@/lib/types'
import { PageHeader } from '@/components/PageHeader'
import { LoadMore } from '@/components/LoadMore'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Dialog } from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { StatTile } from '@/components/ui/stat-tile'
import { StatusChip } from '@/components/ui/status-chip'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const STATUSES = Object.keys(MAIL_STATUS_LABELS) as MailStatus[]
const SUMMARY_KEYS: MailStatus[] = [
  'DELIVERED',
  'OPENED',
  'DEFERRED',
  'BOUNCED',
  'COMPLAINED',
  'FAILED',
]

export function MailStatusChip({ status }: { status: MailStatus }) {
  return (
    <StatusChip tone={MAIL_STATUS_TONES[status]}>
      {MAIL_STATUS_LABELS[status]}
    </StatusChip>
  )
}

function MailDetailDialog({
  id,
  onClose,
}: {
  id: string
  onClose: () => void
}) {
  const mail = useQuery({
    queryKey: ['/ops/mail/messages', id],
    queryFn: async () =>
      (await api.get<MailDetail>(`/ops/mail/messages/${id}`)).data,
  })
  const data = mail.data

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={data?.subject ?? 'E-posta'}
      description={data ? `Alıcı: ${data.to}` : undefined}
      className="w-[min(34rem,calc(100vw-2rem))]"
    >
      <div className="space-y-4 text-sm">
        <FormError error={mail.error} />
        {data ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <MailStatusChip status={data.status} />
              <span className="text-muted-foreground">
                {MAIL_TYPE_LABELS[data.type]}
                {data.organizationName ? ` · ${data.organizationName}` : ''}
              </span>
            </div>
            {data.error ? (
              <p className="text-destructive">{data.error}</p>
            ) : null}
            {data.suppression ? (
              <p>
                Bu adres engelli listesinde (
                {SUPPRESSION_REASON_LABELS[data.suppression.reason]}).
              </p>
            ) : null}
            <dl className="grid grid-cols-[7rem_1fr] gap-y-1">
              <dt className="text-muted-foreground">Oluşturuldu</dt>
              <dd>{formatDateTime(data.createdAt)}</dd>
              <dt className="text-muted-foreground">Son değişiklik</dt>
              <dd>{formatDateTime(data.updatedAt)}</dd>
              {data.opens ? (
                <>
                  <dt className="text-muted-foreground">Açılma</dt>
                  <dd>
                    {data.opens.count} kez, son{' '}
                    {formatDateTime(data.opens.lastAt)}
                  </dd>
                </>
              ) : null}
              {data.resendId ? (
                <>
                  <dt className="text-muted-foreground">Resend kimliği</dt>
                  <dd className="mono text-xs">{data.resendId}</dd>
                </>
              ) : null}
            </dl>
            <div>
              <h3 className="mb-1 font-semibold">Teslim zaman çizelgesi</h3>
              {data.events.length === 0 ? (
                <p className="text-muted-foreground">Henüz rapor yok.</p>
              ) : (
                <ol className="space-y-1.5">
                  {data.events.map((event) => (
                    <li
                      key={event.id}
                      className="flex flex-wrap items-baseline gap-2"
                    >
                      <MailStatusChip status={event.kind} />
                      <span className="text-muted-foreground">
                        {formatDateTime(event.at)}
                      </span>
                      {event.detail ? (
                        <span className="w-full">{event.detail}</span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </>
        ) : mail.isPending ? (
          <p className="text-muted-foreground">Yükleniyor…</p>
        ) : null}
      </div>
    </Dialog>
  )
}

function MessagesTab() {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const q = search.trim()

  const summary = useQuery({
    queryKey: ['/ops/mail/summary'],
    queryFn: async () => (await api.get<MailSummary>('/ops/mail/summary')).data,
    refetchInterval: 30_000,
  })
  const messages = usePaged<MailListItem>(
    '/ops/mail/messages',
    { status, q },
    60_000,
  )
  const rows = messages.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-2 md:grid-cols-6">
        {SUMMARY_KEYS.map((key) => (
          <StatTile
            key={key}
            label={`${MAIL_STATUS_LABELS[key]} · 24 sa`}
            value={summary.data ? String(summary.data.byStatus[key] ?? 0) : '–'}
          />
        ))}
      </dl>
      <div className="flex flex-wrap gap-2">
        <Input
          className="max-w-xs"
          placeholder="Alıcı, konu veya kimlik"
          aria-label="E-posta ara"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select
          className="w-44"
          aria-label="Duruma göre süz"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">Tüm durumlar</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {MAIL_STATUS_LABELS[value]}
            </option>
          ))}
        </Select>
      </div>
      {messages.isPending ? (
        <p className="text-sm text-muted-foreground">Yükleniyor…</p>
      ) : rows.length === 0 && !messages.error ? (
        <EmptyState title="E-posta yok" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Zaman</TableHead>
              <TableHead>Tür</TableHead>
              <TableHead>Alıcı</TableHead>
              <TableHead>Firma</TableHead>
              <TableHead>Durum</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="whitespace-nowrap">
                  {formatDateTime(item.createdAt)}
                </TableCell>
                <TableCell>{MAIL_TYPE_LABELS[item.type]}</TableCell>
                <TableCell>
                  <button
                    type="button"
                    className="text-left underline-offset-2 hover:underline"
                    onClick={() => setSelected(item.id)}
                  >
                    {item.to}
                  </button>
                </TableCell>
                <TableCell>{item.organizationName ?? '–'}</TableCell>
                <TableCell>
                  <MailStatusChip status={item.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <LoadMore query={messages} />
      {selected ? (
        <MailDetailDialog id={selected} onClose={() => setSelected(null)} />
      ) : null}
    </div>
  )
}

function SuppressionsTab() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [removing, setRemoving] = useState<MailSuppression | null>(null)
  const list = useQuery({
    queryKey: ['/ops/mail/suppressions'],
    queryFn: async () =>
      (await api.get<MailSuppression[]>('/ops/mail/suppressions')).data,
  })
  const remove = useMutation({
    mutationFn: (id: string) =>
      api.post(`/ops/mail/suppressions/${id}/remove`, {}),
    onSuccess: () => {
      toast.success('Adres engelli listesinden çıkarıldı')
      void queryClient.invalidateQueries({ queryKey: ['/ops/mail'] })
      void queryClient.invalidateQueries({
        queryKey: ['/ops/mail/suppressions'],
      })
      void queryClient.invalidateQueries({ queryKey: ['/ops/audit'] })
      setRemoving(null)
    },
  })
  const term = search.trim().toLowerCase()
  const rows = (list.data ?? []).filter(
    (row) =>
      !term ||
      row.email.includes(term) ||
      (row.detail ?? '').toLowerCase().includes(term),
  )

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Kalıcı geri dönen veya spam diye işaretleyen adreslere e-posta
        gönderilmez. Bir adresi listeden çıkarmak yalnız adres düzeldiyse
        yapılmalıdır.
      </p>
      <Input
        className="max-w-xs"
        placeholder="Adres veya sunucu yanıtı"
        aria-label="Engelli adres ara"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <FormError error={list.error} />
      {list.isPending ? (
        <p className="text-sm text-muted-foreground">Yükleniyor…</p>
      ) : rows.length === 0 ? (
        <EmptyState title="Engelli adres yok" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Adres</TableHead>
              <TableHead>Neden</TableHead>
              <TableHead>Sunucu yanıtı</TableHead>
              <TableHead>Eklendi</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.email}</TableCell>
                <TableCell>{SUPPRESSION_REASON_LABELS[row.reason]}</TableCell>
                <TableCell className="mono text-xs">
                  {row.detail ?? '–'}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatDateTime(row.createdAt)}
                </TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRemoving(row)}
                  >
                    Kaldır
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Engeli kaldır"
        description={
          removing?.reason === 'COMPLAINT'
            ? `${removing.email} bu adresten spam şikayeti geldi. Engeli kaldırırsanız teslim edilebilirlik zarar görebilir.`
            : `${removing?.email} adresine yeniden e-posta gönderilebilecek.`
        }
        confirmLabel="Engeli kaldır"
        pending={remove.isPending}
        error={remove.error}
        onConfirm={() => removing && remove.mutate(removing.id)}
      />
    </div>
  )
}

export function MailPage() {
  const [tab, setTab] = useState<'messages' | 'suppressions'>('messages')
  const tabs = [
    ['messages', 'Gönderilenler'],
    ['suppressions', 'Engelli adresler'],
  ] as const

  return (
    <>
      <PageHeader
        title="E-posta"
        description="Gönderilen e-postalar, teslim durumları ve engelli adresler."
      />
      <div role="tablist" className="mb-4 flex gap-1 border-b border-border">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={
              tab === key
                ? '-mb-px border-b-2 border-primary px-3 py-2 text-sm font-semibold'
                : 'px-3 py-2 text-sm text-muted-foreground hover:text-foreground'
            }
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'messages' ? <MessagesTab /> : <SuppressionsTab />}
    </>
  )
}
