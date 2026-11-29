export const ENGINE_EVENT_TYPES = [
  { slug: 'achievement.granted', name: 'Achievement granted' },
  { slug: 'achievement.revoked', name: 'Achievement revoked' },
  { slug: 'achievement.renewed', name: 'Achievement renewed' },
  { slug: 'achievement.expired', name: 'Achievement expired' },
  { slug: 'achievement.superseded', name: 'Achievement superseded' },
  { slug: 'metric.delta', name: 'Metric delta', requiresMetric: true },
  { slug: 'tier.changed', name: 'Tier changed' },
  { slug: 'tier.request.submitted', name: 'Tier request submitted' },
  { slug: 'tier.request.approved', name: 'Tier request approved' },
  { slug: 'tier.request.rejected', name: 'Tier request rejected' },
] as const

export const ENGINE_METRICS = [{ slug: 'points', name: 'Points', kind: 'stored' as const }] as const

export type EngineEventTypeSlug = (typeof ENGINE_EVENT_TYPES)[number]['slug']
export type EngineMetricSlug = (typeof ENGINE_METRICS)[number]['slug']

export const DEFAULT_ACHIEVEMENT_METRIC_SLUG: EngineMetricSlug = 'points'

/** @deprecated Use {@link DEFAULT_ACHIEVEMENT_METRIC_SLUG}. */
export const DEFAULT_ACHIEVEMENT_METRIC = DEFAULT_ACHIEVEMENT_METRIC_SLUG

/** Grant standing audit logs — progression already runs from Grants hooks / status helpers. */
export const GRANT_AUDIT_EVENT_SLUGS: ReadonlySet<string> = new Set([
  'achievement.granted',
  'achievement.revoked',
  'achievement.renewed',
  'achievement.expired',
  'achievement.superseded',
])

/** Tier-request lifecycle logs — TierRequests afterChange already syncs the ladder. */
export const TIER_REQUEST_AUDIT_EVENT_SLUGS: ReadonlySet<string> = new Set([
  'tier.request.submitted',
  'tier.request.approved',
  'tier.request.rejected',
])

export function isGrantAuditEventSlug(slug: string | null | undefined): boolean {
  return typeof slug === 'string' && GRANT_AUDIT_EVENT_SLUGS.has(slug)
}

export function isTierRequestAuditEventSlug(slug: string | null | undefined): boolean {
  return typeof slug === 'string' && TIER_REQUEST_AUDIT_EVENT_SLUGS.has(slug)
}
