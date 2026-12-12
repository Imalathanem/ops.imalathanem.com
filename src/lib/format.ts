const dateTime = new Intl.DateTimeFormat('tr-TR', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatDateTime(value: string | null | undefined): string {
  return value ? dateTime.format(new Date(value)) : '—'
}

export function formatRelative(value: string | null | undefined): string {
  if (!value) return '—'
  const seconds = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 1000))
  if (seconds < 60) return 'şimdi'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} dk önce`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} sa önce`
  return `${Math.round(hours / 24)} gün önce`
}

export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return days > 0 ? `${days} g ${hours} sa` : `${hours} sa ${minutes} dk`
}

export const ROLE_LABELS: Record<string, string> = {
  owner: 'Sahip',
  custom: 'Özel rol',
  olcu: 'Ölçü',
  teklif: 'Teklif',
  usta: 'Usta',
  sofor: 'Şoför',
}
