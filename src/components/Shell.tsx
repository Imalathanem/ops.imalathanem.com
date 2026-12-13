import { NavLink, Outlet } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Activity,
  Building2,
  LayoutDashboard,
  LogOut,
  Mail,
  Radio,
  ScrollText,
  Users,
} from 'lucide-react'
import { api } from '@/lib/api'
import { SESSION_KEY } from '@/lib/session'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/', label: 'Genel bakış', icon: LayoutDashboard, end: true },
  { to: '/kullanicilar', label: 'Kullanıcılar', icon: Users },
  { to: '/firmalar', label: 'Firmalar', icon: Building2 },
  { to: '/canli', label: 'Canlı', icon: Radio },
  { to: '/aktivite', label: 'Aktivite', icon: Activity },
  { to: '/eposta', label: 'E-posta', icon: Mail },
  { to: '/kayit', label: 'İşlem kaydı', icon: ScrollText },
]

export function Shell() {
  const queryClient = useQueryClient()
  const logout = useMutation({
    mutationFn: () => api.delete('/ops/session'),
    onSuccess: () => {
      queryClient.clear()
      queryClient.setQueryData(SESSION_KEY, false)
    },
  })

  return (
    <div className="min-h-screen md:grid md:grid-cols-[13rem_1fr]">
      <aside className="flex flex-col gap-1 border-b border-border bg-muted p-3 md:sticky md:top-0 md:h-screen md:border-r md:border-b-0">
        <p className="px-2 py-2 text-sm font-bold tracking-tight">
          İmalathanem <span className="text-muted-foreground">ops</span>
        </p>
        <nav
          aria-label="Ana menü"
          className="flex gap-1 overflow-x-auto md:flex-col"
        >
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-md px-2.5 py-2 text-sm whitespace-nowrap hover:bg-accent',
                  isActive && 'bg-accent font-medium text-accent-foreground',
                )
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <Button
          variant="ghost"
          size="sm"
          className="mt-auto justify-start"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut aria-hidden="true" /> Çıkış
        </Button>
      </aside>
      <main className="min-w-0 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  )
}
