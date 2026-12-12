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

  const organizations = usePaged<OpsOrganization>('/ops/organizations', { search })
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
              <TableHead>Kayıt</TableHead>
              <TableHead>
                <span className="sr-only">İşlemler</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((organization) => (
              <TableRow key={organization.id}>
                <TableCell className="font-medium">{organization.name}</TableCell>
                <TableCell className="mono text-xs">{organization.slug}</TableCell>
                <TableCell>
                  {organization.status === 'active' ? (
                    <StatusChip tone="ok">Aktif</StatusChip>
                  ) : (
                    <StatusChip tone="ship">Askıda</StatusChip>
                  )}
                </TableCell>
                <TableCell>{formatDateTime(organization.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline" onClick={() => setTarget(organization)}>
                    {organization.status === 'active' ? 'Askıya al' : 'Yeniden etkinleştir'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <LoadMore query={organizations} />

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
