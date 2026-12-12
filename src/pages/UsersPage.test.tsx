import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/lib/api'
import { DeleteUserDialog } from '@/pages/UsersPage'
import type { OpsUser } from '@/lib/types'

const user: OpsUser = {
  id: 'u1',
  name: 'Veli Usta',
  email: 'veli@ornek.com',
  phone: null,
  role: 'usta',
  status: 'active',
  invitationPending: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  organizationId: 'o1',
  organizationName: 'Atölye',
  lastSeenAt: null,
  activeSessions: 0,
  online: false,
}

function renderDialog(onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <DeleteUserDialog user={user} onClose={onClose} />
    </QueryClientProvider>,
  )
  return onClose
}

describe('DeleteUserDialog', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(api, 'get').mockResolvedValue({
      data: {
        id: 'u1',
        name: user.name,
        email: user.email,
        isOwner: false,
        confirmWith: 'veli@ornek.com',
        willDelete: { sessions: 2, pushTokens: 1 },
        kept: { workOrders: 3, invoices: 0, auditEntries: 5 },
      },
    })
  })

  it('doğru e-posta yazılana kadar silmeyi kapalı tutar ve onayla siler', async () => {
    const remove = vi.spyOn(api, 'delete').mockResolvedValue({ data: { deleted: true } })
    const onClose = renderDialog()
    const button = await screen.findByRole('button', { name: 'Kalıcı olarak sil' })
    expect(button).toBeDisabled()

    const input = await screen.findByRole('textbox')
    await userEvent.type(input, 'yanlis@ornek.com')
    expect(button).toBeDisabled()

    await userEvent.clear(input)
    await userEvent.type(input, 'veli@ornek.com')
    expect(button).toBeEnabled()
    await userEvent.click(button)

    await waitFor(() =>
      expect(remove).toHaveBeenCalledWith('/ops/users/u1', {
        data: { confirm: 'veli@ornek.com' },
      }),
    )
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it('firma sahibini silmeye izin vermez', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      data: {
        id: 'u1',
        name: user.name,
        email: user.email,
        isOwner: true,
        confirmWith: 'veli@ornek.com',
        willDelete: { sessions: 0, pushTokens: 0 },
        kept: { workOrders: 0, invoices: 0, auditEntries: 0 },
      },
    })
    renderDialog()
    await screen.findByText('Firma sahibi silinemez.')
    await userEvent.type(screen.getByRole('textbox'), 'veli@ornek.com')
    expect(screen.getByRole('button', { name: 'Kalıcı olarak sil' })).toBeDisabled()
  })
})
