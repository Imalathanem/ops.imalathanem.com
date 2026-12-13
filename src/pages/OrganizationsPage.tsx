import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { usePaged } from '@/lib/paged'
import type { OpsOrganization } from '@/lib/types'
import { PageHeader } from '@/components/PageHeader'
import { LoadMore } from '@/components/LoadMore'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { StatusChip } from '@/components/ui/status-chip'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function OrganizationsPage() {
  const queryClient = useQueryClient()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [target, setTarget] = useState<OpsOrganization | null>(null)
  const [paidTarget, setPaidTarget] = useState<OpsOrganization | null>(null)
  const [paidDate, setPaidDate] = useState('')

  const organizations = usePaged<OpsOrganization>('/ops/organizations', {
    search,
  })
  const rows = organizations.data?.pages.flatMap((page) => page.items) ?? []

  const toggle = useMutation({
    mutationFn: (organization: OpsOrganization) =>
      api.patch(`/ops/organizations/${organization.id}/status`, {
        status: organization.status === 'active' ? 'disabled' : 'active',
      }),
    onSuccess: () => {
      toast.success('Firma durumu güncellendi')
      void queryClient.invalidateQueries({ queryKey: ['/ops/organizations'] })
      setTarget(null)
    },
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    setSearch(searchInput.trim())
  }

  const setPaid = useMutation({
    mutationFn: ({ id, date }: { id: string; date: string | null }) =>
      // Secilen gunun sonuna kadar acik: gun sonu yerel saatle UTC'ye cevrilir.
      api.patch(`/ops/organizations/${id}/paid-until`, {
        paidUntil: date ? new Date(`${date}T23:59:59`).toISOString() : null,
      }),
    onSuccess: () => {
      toast.success('Ücretli dönem güncellendi')
      void queryClient.invalidateQueries({ queryKey: ['/ops/organizations'] })
      setPaidTarget(null)
    },
  })

  const openPaid = (organization: OpsOrganization) => {
    setPaidDate(organization.subscription.paidUntil?.slice(0, 10) ?? '')
    setPaidTarget(organization)
  }

  const suspending = target?.status === 'active'

  return (
    <>
      <PageHeader
        title="Firmalar"
        description="Askıya alınan firmanın üyeleri giriş yapamaz ve açık oturumları kapanır."
      />
      <form onSubmit={submit} className="mb-4 flex gap-2" role="search">
        <Input
          aria-label="Ara"
          placeholder="Firma adı veya adres"
          className="max-w-xs"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <Button type="submit" variant="outline">
          Ara
        </Button>
      </form>

      <FormError error={organizations.error} />

      {organizations.isPending ? (
        <p className="text-sm text-muted-foreground">Yükleniyor…</p>
      ) : rows.length === 0 ? (
        <EmptyState title="Firma bulunamadı" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Firma</TableHead>
              <TableHead>Adres</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Kayıt</TableHead>
              <TableHead>
                <span className="sr-only">İşlemler</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((organization) => (
              <TableRow key={organization.id}>
                <TableCell className="font-medium">
                  {organization.name}
                </TableCell>
                <TableCell className="mono text-xs">
                  {organization.slug}
                </TableCell>
                <TableCell>
                  {organization.status === 'active' ? (
                    <StatusChip tone="ok">Aktif</StatusChip>
                  ) : (
                    <StatusChip tone="ship">Askıda</StatusChip>
                  )}
                </TableCell>
                <TableCell>
                  {organization.subscription.plan === 'paid' ? (
                    <StatusChip tone="ok">
                      Ücretli ·{' '}
                      {organization.subscription.paidUntil?.slice(0, 10)}
                    </StatusChip>
                  ) : organization.subscription.plan === 'trial' ? (
                    <StatusChip tone="wait">
                      Deneme ·{' '}
                      {organization.subscription.trialEndsAt.slice(0, 10)}
                    </StatusChip>
                  ) : (
                    <StatusChip tone="ship">Ücretsiz</StatusChip>
                  )}
                </TableCell>
                <TableCell>{formatDateTime(organization.createdAt)}</TableCell>
                <TableCell className="space-x-2 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openPaid(organization)}
                  >
                    Ücretli dönem
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setTarget(organization)}
                  >
                    {organization.status === 'active'
                      ? 'Askıya al'
                      : 'Yeniden etkinleştir'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <LoadMore query={organizations} />

      <Dialog
        open={paidTarget !== null}
        onOpenChange={(open) => !open && setPaidTarget(null)}
        title="Ücretli dönem"
        description={`${paidTarget?.name} tüm modülleri bu tarihin sonuna kadar kullanır. Boş bırakıp kaydederseniz ücretli dönem kaldırılır.`}
      >
        <div className="space-y-4">
          <FormError error={setPaid.error} />
          <Input
            type="date"
            aria-label="Ücretli dönem bitişi"
            value={paidDate}
            onChange={(event) => setPaidDate(event.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPaidTarget(null)}
            >
              Vazgeç
            </Button>
            <Button
              type="button"
              disabled={setPaid.isPending}
              onClick={() =>
                paidTarget &&
                setPaid.mutate({ id: paidTarget.id, date: paidDate || null })
              }
            >
              Kaydet
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => !open && setTarget(null)}
        title={suspending ? 'Firmayı askıya al' : 'Firmayı yeniden etkinleştir'}
        description={
          suspending
            ? `${target?.name} üyeleri giriş yapamaz, açık oturumları kapanır.`
            : `${target?.name} üyeleri yeniden giriş yapabilir.`
        }
        confirmLabel={suspending ? 'Askıya al' : 'Etkinleştir'}
        pending={toggle.isPending}
        error={toggle.error}
        onConfirm={() => target && toggle.mutate(target)}
      />
    </>
  )
}
