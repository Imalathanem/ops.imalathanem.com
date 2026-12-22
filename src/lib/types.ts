export interface Page<T> {
  items: T[]
  nextCursor: string | null
}

export interface OpsUser {
  id: string
  name: string
  email: string | null
  phone: string | null
  role: string
  status: 'active' | 'disabled'
  invitationPending: boolean
  createdAt: string
  organizationId: string
  organizationName: string | null
  lastSeenAt: string | null
  activeSessions: number
  online: boolean
}

export interface DeletionPlan {
  id: string
  name: string
  email: string | null
  isOwner: boolean
  confirmWith: string
  willDelete: { sessions: number; pushTokens: number }
  kept: { workOrders: number; invoices: number; auditEntries: number }
}

export interface OpsOrganization {
  id: string
  name: string
  slug: string
  status: 'active' | 'disabled'
  createdAt: string
  subscription: {
    plan: 'paid' | 'trial' | 'free'
    trialEndsAt: string
    paidUntil: string | null
  }
}

export interface Overview {
  organizations: { total: number; active: number; disabled: number }
  users: { active: number; disabled: number; invitationPending: number }
  logins24h: number
  online: number
  days: { date: string; organizations: number; users: number }[]
}

export interface SystemInfo {
  api: {
    version: string | null
    node: string
    uptimeSeconds: number
    memoryMb: { rss: number; heapUsed: number }
  }
  database: {
    pingMs: number
    dataSizeMb: number
    storageSizeMb: number
    collections: number
    counts: { name: string; count: number }[]
  }
}

export interface LiveSession {
  sessionId: string
  userId: string | null
  userName: string
  role: string | null
  organizationId: string | null
  organizationName: string | null
  device: string
  ip: string
  lastUsedAt: string
  signedInAt: string
}

export interface ActivityItem {
  id: string
  at: string
  actorName: string
  actorRole: string
  action: string
  entity: string
  entityCode: string | null
  summary: string
  organizationId: string
  organizationName: string | null
}

export interface OpsAuditItem {
  id: string
  at: string
  action: string
  targetType: string | null
  targetId: string | null
  summary: string
  ip: string
}

export type MailStatus =
  | 'QUEUED'
  | 'SENT'
  | 'DEFERRED'
  | 'DELIVERED'
  | 'OPENED'
  | 'BOUNCED'
  | 'COMPLAINED'
  | 'FAILED'
  | 'SUPPRESSED'

export interface MailListItem {
  id: string
  type: 'password-reset' | 'member-invitation' | 'demo-request'
  to: string
  subject: string
  status: MailStatus
  organizationId: string | null
  organizationName: string | null
  opens: { count: number; firstAt: string; lastAt: string } | null
  createdAt: string
  updatedAt: string
}

export interface MailEvent {
  id: string
  kind: MailStatus
  at: string
  detail?: string
}

export interface MailDetail extends MailListItem {
  resendId: string | null
  error: string | null
  events: MailEvent[]
  suppression: { id: string; reason: 'BOUNCE' | 'COMPLAINT'; createdAt: string } | null
}

export interface MailSummary {
  since: string
  total: number
  byStatus: Partial<Record<MailStatus, number>>
}

export interface MailSuppression {
  id: string
  email: string
  reason: 'BOUNCE' | 'COMPLAINT'
  detail: string | null
  mailMessageId: string | null
  createdAt: string
}
