import { useQuery } from '@tanstack/react-query'
import { Building2, LogIn, Radio, Users } from 'lucide-react'
import { api } from '@/lib/api'
import { formatUptime } from '@/lib/format'
import type { Overview, SystemInfo } from '@/lib/types'
import { PageHeader } from '@/components/PageHeader'
import { FormError } from '@/components/FormError'
import { StatTile } from '@/components/ui/stat-tile'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function SignupChart({ days }: { days: Overview['days'] }) {
  const max = Math.max(1, ...days.map((day) => day.users))
  return (
    <div
      role="img"
      aria-label="Son 30 günde günlük yeni kullanıcı sayısı"
      className="flex h-32 items-end gap-1"
    >
      {days.map((day) => (
        <div
          key={day.date}
          title={`${day.date}: ${day.users} kullanıcı, ${day.organizations} firma`}
          className="min-h-px flex-1 rounded-sm bg-primary/70"
          style={{ height: `${(day.users / max) * 100}%` }}
        />
      ))}
    </div>
  )
}

export function OverviewPage() {
  const overview = useQuery({
    queryKey: ['ops', 'overview'],
    queryFn: async () => (await api.get<Overview>('/ops/overview')).data,
    refetchInterval: 30_000,
  })
  const system = useQuery({
    queryKey: ['ops', 'system'],
    queryFn: async () => (await api.get<SystemInfo>('/ops/system')).data,
    refetchInterval: 30_000,
  })

  const data = overview.data
  const sys = system.data

  return (
    <>
      <PageHeader title="Genel bakış" description="Platform özeti, 30 sn'de bir yenilenir." />
      <FormError error={overview.error ?? system.error} />

      {data ? (
        <>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
              icon={Building2}
              label="Firma"
              value={data.organizations.total}
              hint={`${data.organizations.disabled} askıda`}
            />
            <StatTile
              icon={Users}
              label="Kullanıcı"
              value={data.users.active}
              hint={`${data.users.disabled} pasif, ${data.users.invitationPending} davet bekliyor`}
            />
            <StatTile icon={Radio} label="Şu an çevrimiçi" value={data.online} />
            <StatTile icon={LogIn} label="Son 24 saat giriş" value={data.logins24h} />
          </dl>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Yeni kullanıcı, son 30 gün</CardTitle>
            </CardHeader>
            <CardContent>
              <SignupChart days={data.days} />
            </CardContent>
          </Card>
        </>
      ) : null}

      {sys ? (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Sistem</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatTile label="Veritabanı yanıtı" value={`${sys.database.pingMs} ms`} />
              <StatTile
                label="Veri boyutu"
                value={`${sys.database.dataSizeMb} MB`}
                hint={`${sys.database.collections} koleksiyon`}
              />
              <StatTile
                label="API belleği"
                value={`${sys.api.memoryMb.rss} MB`}
                hint={`heap ${sys.api.memoryMb.heapUsed} MB`}
              />
              <StatTile
                label="API çalışma süresi"
                value={formatUptime(sys.api.uptimeSeconds)}
                hint={`Node ${sys.api.node}`}
              />
            </dl>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              {sys.database.counts.map((entry) => (
                <li key={entry.name}>
                  {entry.name}: <span className="mono text-foreground">{entry.count}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </>
  )
}
