import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { api, setUnauthorizedHandler } from '@/lib/api'
import { SESSION_KEY } from '@/lib/session'
import { Shell } from '@/components/Shell'
import { LoginPage } from '@/pages/LoginPage'
import { OverviewPage } from '@/pages/OverviewPage'
import { UsersPage } from '@/pages/UsersPage'
import { OrganizationsPage } from '@/pages/OrganizationsPage'
import { MailPage } from '@/pages/MailPage'
import { LivePage } from '@/pages/LivePage'
import { ActivityPage } from '@/pages/ActivityPage'
import { AuditPage } from '@/pages/AuditPage'


async function fetchSession(): Promise<boolean> {
  try {
    await api.get('/ops/session')
    return true
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return false
    }
    throw error
  }
}

export default function App() {
  const queryClient = useQueryClient()
  const session = useQuery({ queryKey: SESSION_KEY, queryFn: fetchSession })

  useEffect(() => {
    setUnauthorizedHandler(() =>
      queryClient.setQueryData(SESSION_KEY, false),
    )
    return () => setUnauthorizedHandler(null)
  }, [queryClient])

  if (session.isPending) {
    return <p className="p-8 text-sm text-muted-foreground">Yükleniyor…</p>
  }
  if (session.isError) {
    return (
      <p role="alert" className="p-8 text-sm text-destructive">
        Sunucuya ulaşılamadı. Sayfayı yenileyin.
      </p>
    )
  }
  if (!session.data) return <LoginPage />

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<OverviewPage />} />
        <Route path="kullanicilar" element={<UsersPage />} />
        <Route path="firmalar" element={<OrganizationsPage />} />
        <Route path="canli" element={<LivePage />} />
        <Route path="aktivite" element={<ActivityPage />} />
        <Route path="eposta" element={<MailPage />} />
        <Route path="kayit" element={<AuditPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
