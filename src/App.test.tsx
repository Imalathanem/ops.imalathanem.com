import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { AxiosError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/lib/api'
import App from '@/App'

function unauthorized() {
  return new AxiosError('x', '401', undefined, undefined, {
    status: 401,
    data: { message: 'Operasyon anahtarı geçersiz' },
  } as never)
}

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('giriş akışı', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('oturum yoksa giriş formunu gösterir; yanlış anahtarda hata verir', async () => {
    vi.spyOn(api, 'get').mockRejectedValue(unauthorized())
    const post = vi.spyOn(api, 'post').mockRejectedValue(unauthorized())
    renderApp()

    await userEvent.type(await screen.findByLabelText('Operasyon anahtarı'), 'yanlis')
    await userEvent.click(screen.getByRole('button', { name: 'Giriş yap' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Operasyon anahtarı geçersiz')
    expect(post).toHaveBeenCalledWith('/ops/session', { key: 'yanlis' })
  })

  it('geçerli oturumda panele geçer', async () => {
    vi.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url === '/ops/session') return { data: { authenticated: true } }
      return { data: { items: [], nextCursor: null } }
    })
    renderApp()
    await waitFor(() =>
      expect(screen.getByRole('navigation', { name: 'Ana menü' })).toBeInTheDocument(),
    )
  })
})
