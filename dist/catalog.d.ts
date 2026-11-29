export declare const ENGINE_EVENT_TYPES: readonly [{
    readonly slug: "achievement.granted";
    readonly name: "Achievement granted";
}, {
    readonly slug: "achievement.revoked";
    readonly name: "Achievement revoked";
}, {
    readonly slug: "achievement.renewed";
    readonly name: "Achievement renewed";
}, {
    readonly slug: "achievement.expired";
    readonly name: "Achievement expired";
}, {
    readonly slug: "achievement.superseded";
    readonly name: "Achievement superseded";
}, {
    readonly slug: "metric.delta";
    readonly name: "Metric delta";
    readonly requiresMetric: true;
}, {
    readonly slug: "tier.changed";
    readonly name: "Tier changed";
}, {
    readonly slug: "tier.request.submitted";
    readonly name: "Tier request submitted";
}, {
    readonly slug: "tier.request.approved";
    readonly name: "Tier request approved";
}, {
    readonly slug: "tier.request.rejected";
    readonly name: "Tier request rejected";
}];
export declare const ENGINE_METRICS: readonly [{
    readonly slug: "points";
    readonly name: "Points";
    readonly kind: "stored";
}];
export type EngineEventTypeSlug = (typeof ENGINE_EVENT_TYPES)[number]['slug'];
export type EngineMetricSlug = (typeof ENGINE_METRICS)[number]['slug'];
export declare const DEFAULT_ACHIEVEMENT_METRIC_SLUG: EngineMetricSlug;
/** @deprecated Use {@link DEFAULT_ACHIEVEMENT_METRIC_SLUG}. */
export declare const DEFAULT_ACHIEVEMENT_METRIC: "points";
/** Grant standing audit logs — progression already runs from Grants hooks / status helpers. */
export declare const GRANT_AUDIT_EVENT_SLUGS: ReadonlySet<string>;
/** Tier-request lifecycle logs — TierRequests afterChange already syncs the ladder. */
export declare const TIER_REQUEST_AUDIT_EVENT_SLUGS: ReadonlySet<string>;
export declare function isGrantAuditEventSlug(slug: string | null | undefined): boolean;
export declare function isTierRequestAuditEventSlug(slug: string | null | undefined): boolean;
//# sourceMappingURL=catalog.d.ts.map