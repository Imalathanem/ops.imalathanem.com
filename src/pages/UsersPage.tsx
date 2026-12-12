import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { formatDateTime, formatRelative, ROLE_LABELS } from '@/lib/format'
import { usePaged } from '@/lib/paged'
import type { DeletionPlan, OpsUser } from '@/lib/types'
import { PageHeader } from '@/components/PageHeader'
import { LoadMore } from '@/components/LoadMore'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Dialog } from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { StatusChip } from '@/components/ui/status-chip'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function DeleteUserDialog({
  user,
  onClose,
}: {
  user: OpsUser
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [confirm, setConfirm] = useState('')
  const plan = useQuery({
    queryKey: ['ops', 'deletion-plan', user.id],
    queryFn: async () =>
      (await api.get<DeletionPlan>(`/ops/users/${user.id}/deletion-plan`)).data,
  })
  const remove = useMutation({
    mutationFn: () => api.delete(`/ops/users/${user.id}`, { data: { confirm } }),
    onSuccess: () => {
      toast.success('Kullanıcı silindi')
      void queryClient.invalidateQueries({ queryKey: ['/ops/users'] })
      onClose()
    },
  })
  const expected = plan.data?.confirmWith ?? ''

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title="Kullanıcıyı sil"
      description="Bu işlem geri alınamaz."
    >
      <div className="space-y-4">
        <FormError error={plan.error ?? remove.error} />
        {plan.data ? (
          <>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              <li>
                Silinecek: {plan.data.willDelete.sessions} oturum,{' '}
                {plan.data.willDelete.pushTokens} bildirim cihazı
              </li>
              <li>
                Korunacak (kullanıcıya bağlı kayıtlar): {plan.data.kept.workOrders} iş
                emri, {plan.data.kept.invoices} fatura, {plan.data.kept.auditEntries}{' '}
                denetim girdisi
              </li>
              {plan.data.isOwner ? (
                <li className="font-medium text-destructive">
                  Firma sahibi silinemez.
                </li>
              ) : null}
            </ul>
            <label className="block space-y-1.5 text-sm">
              Onaylamak için <b className="mono">{expected}</b> yazın
              <Input
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                autoComplete="off"
              />
            </label>
          </>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Vazgeç
          </Button>
          <Button
            variant="destructive"
            disabled={
              !plan.data || plan.data.isOwner || confirm !== expected || remove.isPending
            }
            onClick={() => remove.mutate()}
          >
            {remove.isPending ? 'Siliniyor…' : 'Kalıcı olarak sil'}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}

export function UsersPage() {
  const queryClient = useQueryClient()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [toggling, setToggling] = useState<OpsUser | null>(null)
  const [deleting, setDeleting] = useState<OpsUser | null>(null)

  const users = usePaged<OpsUser>('/ops/users', { search, status })
  const rows = users.data?.pages.flatMap((page) => page.items) ?? []

  const toggle = useMutation({
    mutationFn: (user: OpsUser) =>
      api.patch(`/ops/users/${user.id}/status`, {
        status: user.status === 'active' ? 'disabled' : 'active',
      }),
    onSuccess: () => {
      toast.success('Durum güncellendi')
      void queryClient.invalidateQueries({ queryKey: ['/ops/users'] })
      setToggling(null)
    },
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    setSearch(searchInput.trim())
  }

  const disabling = toggling?.status === 'active'

  return (
    <>
      <PageHeader title="Kullanıcılar" description="Tüm firmalardaki kullanıcılar." />

      <form onSubmit={submit} className="mb-4 flex flex-wrap gap-2" role="search">
        <Input
          aria-label="Ara"
          placeholder="Ad, e-posta veya telefon"
          className="max-w-xs"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <div className="w-40">
          <Select
            aria-label="Durum"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Tüm durumlar</option>
            <option value="active">Aktif</option>
            <option value="disabled">Pasif</option>
          </Select>
        </div>
        <Button type="submit" variant="outline">
          Ara
        </Button>
      </form>

      <FormError error={users.error} />

      {users.isPending ? (
        <p className="text-sm text-muted-foreground">Yükleniyor…</p>
      ) : rows.length === 0 ? (
        <EmptyState title="Kullanıcı bulunamadı" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kullanıcı</TableHead>
              <TableHead>Firma</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead>Son görülme</TableHead>
              <TableHead>Kayıt</TableHead>
              <TableHead>
                <span className="sr-only">İşlemler</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="font-medium">{user.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {user.email ?? user.phone ?? '—'}
                  </div>
                </TableCell>
                <TableCell>{user.organizationName ?? '—'}</TableCell>
                <TableCell>{ROLE_LABELS[user.role] ?? user.role}</TableCell>
                <TableCell>
                  {user.online ? (
                    <StatusChip tone="ok">Çevrimiçi</StatusChip>
                  ) : user.status === 'disabled' ? (
                    <StatusChip tone="ship">Pasif</StatusChip>
                  ) : user.invitationPending ? (
                    <StatusChip tone="wait">Davet bekliyor</StatusChip>
                  ) : (
                    <StatusChip tone="run">Aktif</StatusChip>
                  )}
                </TableCell>
                <TableCell>{formatRelative(user.lastSeenAt)}</TableCell>
                <TableCell>{formatDateTime(user.createdAt)}</TableCell>
                <TableCell>
                  {user.role === 'owner' ? (
                    <span className="text-xs text-muted-foreground">Firma sahibi</span>
                  ) : (
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => setToggling(user)}>
                        {user.status === 'active' ? 'Pasife al' : 'Aktifleştir'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleting(user)}>
                        Sil
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <LoadMore query={users} />

      <ConfirmDialog
        open={toggling !== null}
        onOpenChange={(open) => !open && setToggling(null)}
        title={disabling ? 'Kullanıcıyı pasife al' : 'Kullanıcıyı aktifleştir'}
        description={
          disabling
            ? `${toggling?.name} açık oturumlarından hemen çıkarılır ve giriş yapamaz.`
            : `${toggling?.name} yeniden giriş yapabilir.`
        }
        confirmLabel={disabling ? 'Pasife al' : 'Aktifleştir'}
        pending={toggle.isPending}
        error={toggle.error}
        onConfirm={() => toggling && toggle.mutate(toggling)}
      />
      {deleting ? (
        <DeleteUserDialog user={deleting} onClose={() => setDeleting(null)} />
      ) : null}
    </>
  )
}
