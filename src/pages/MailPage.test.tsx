import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/lib/api'
import { MailPage } from '@/pages/MailPage'

const suppression = {
  id: 's1',
  email: 'gecersiz@ornek.com',
  reason: 'COMPLAINT',
  detail: null,
  mailMessageId: null,
  createdAt: '2026-12-01T10:00:00.000Z',
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MailPage />
    </QueryClientProvider>,
  )
}

describe('MailPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(api, 'get').mockImplementation(async (path: string) => {
      if (path === '/ops/mail/messages')
        return {
          data: {
            items: [
              {
                id: 'm1',
                type: 'password-reset',
                to: 'usta@ornek.com',
                subject: 'Şifre sıfırlama',
                status: 'BOUNCED',
                organizationId: null,
                organizationName: 'Atölye',
                opens: null,
                createdAt: '2026-12-01T10:00:00.000Z',
                updatedAt: '2026-12-01T10:00:00.000Z',
              },
            ],
            nextCursor: null,
          },
        }
      if (path === '/ops/mail/summary')
        return { data: { since: '', total: 1, byStatus: { BOUNCED: 1 } } }
      return { data: [suppression] }
    })
  })

  it('gönderilen e-postayı durumuyla listeler', async () => {
    renderPage()
    expect(await screen.findByText('usta@ornek.com')).toBeInTheDocument()
    expect(screen.getByText('Geri döndü', { selector: 'span' })).toBeInTheDocument()
  })

  it('şikayet eden adresin engelini uyarıyla ve onayla kaldırır', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: { removed: true } })
    renderPage()
    await userEvent.click(await screen.findByRole('tab', { name: 'Engelli adresler' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Kaldır' }))
    expect(screen.getByText(/teslim edilebilirlik zarar görebilir/)).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Engeli kaldır' }))
    expect(post).toHaveBeenCalledWith('/ops/mail/suppressions/s1/remove', {})
  })
})
