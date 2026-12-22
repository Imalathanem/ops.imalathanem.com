import type { MailListItem, MailStatus } from '@/lib/types'

type Tone = 'wait' | 'run' | 'ship' | 'ok'

export const MAIL_STATUS_LABELS: Record<MailStatus, string> = {
  QUEUED: 'Sırada',
  SENT: 'Gönderildi',
  DEFERRED: 'Ertelendi',
  DELIVERED: 'Teslim edildi',
  OPENED: 'Açıldı',
  BOUNCED: 'Geri döndü',
  COMPLAINED: 'Şikayet',
  FAILED: 'Gönderilemedi',
  SUPPRESSED: 'Engelli',
}

/** Sorunlu durumlar (geri dönen, şikayet, hata, engel) "run" tonuyla öne çıkar. */
export const MAIL_STATUS_TONES: Record<MailStatus, Tone> = {
  QUEUED: 'wait',
  SENT: 'ship',
  DEFERRED: 'wait',
  DELIVERED: 'ok',
  OPENED: 'ok',
  BOUNCED: 'run',
  COMPLAINED: 'run',
  FAILED: 'run',
  SUPPRESSED: 'run',
}

export const MAIL_TYPE_LABELS: Record<MailListItem['type'], string> = {
  'password-reset': 'Şifre sıfırlama',
  'member-invitation': 'Ekip daveti',
  'demo-request': 'Demo talebi',
}

export const SUPPRESSION_REASON_LABELS = {
  BOUNCE: 'Kalıcı geri dönüş',
  COMPLAINT: 'Spam şikayeti',
} as const
