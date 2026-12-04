# Collections and system catalog

Default slug prefix: `achievement-` (`collections.prefix` / `collections.slugs`).

## System rows (`seedAchievementCatalog`)

| Slug | Collection | Role |
| --- | --- | --- |
| `points` | metrics | Default stored metric |
| `metric.delta` | event-types | Score change (needs metric + change) |
| `achievement.granted` | event-types | Written on grant |
| `achievement.revoked` | event-types | Written on revoke |
| `achievement.renewed` | event-types | Written when an ongoing grant is renewed |
| `achievement.expired` | event-types | Written when an ongoing grant expires |
| `achievement.superseded` | event-types | Written when an ongoing grant is superseded |
| `tier.changed` | event-types | Written when derived tier moves |
| `tier.request.submitted` | event-types | Tier request created or reopened as pending |
| `tier.request.approved` | event-types | Tier request approved |
| `tier.request.rejected` | event-types | Tier request rejected |

The plugin protects these slugs. System seed creates those rows; you seed computed metrics and host anchors yourself.

## Achievement definitions

| Field | Notes |
| --- | --- |
| `lifecycle` | `once` (default) or `ongoing`. Ongoing grants keep one row and change `status` instead of delete-to-revoke. |
| `metadata` | Optional JSON. Opaque to the plugin — host/product structure only (not localized copy). Seed with `seedAchievements`; clear with `metadata: null`. |

## Grants

| Field | Notes |
| --- | --- |
| `status` | `active` (default) \| `expired` \| `superseded`. For ongoing definitions, only `active` counts as complete. |
| `renewedAt` | Set by `renewGrant`. |
| `supersededBy` | Optional relationship to the replacement grant. |

Helpers: `renewGrant`, `expireGrant`, `supersedeGrant` (ongoing definitions only).

## Metrics

| Field | Notes |
| --- | --- |
| `kind` | `stored` (default) or `computed` |
| `compute` | When computed: `elapsed` (v1) |
| `unit` / `since` / `eventType` | Elapsed config. Units: seconds, minutes, hours, days, years (365-day years). `since` = built-ins + host anchor keys |

Event types: `requiresActor`, `requiresMetric`, `requiresSubject`, optional `snapshotActorTiers` (stamp derived actor ranks on the log). `event-count` may set `actorTier` against that snapshot, at-least, in the rule’s scope.

Stored totals: `achievement-metric-balances` (`user`, `scope`, `metric`, `value`, unique `key`). Updated by `recordMetricChange`; rebuilt by reconcile.

## Access

- Catalog / grants / logs / reactions / request approval: host `canReview(user, scopeId)`.
- Metric balances: reviewers can read/delete; trusted helpers write.
- Member requests: collection access + eligibility hooks.
- Leaderboard: authenticated users; `{ user, value, rank }` for stored metrics.

## Log subjects

`subjects.collections` (slug list or `'all'`) adds polymorphic `subject` on logs and `requiresSubject` / `subjectRelationTo` on event types. System types leave subject off. Host types such as `comment.created` typically set `requiresSubject: true` and `subjectRelationTo` to the matching collection. `'all'` drops plugin collections and `payload-*`.

## Reactions

`achievement-reactions`: localized `name` (Admin title), `trigger` (`event` | `achievement.granted` | `achievement.revoked`) + `action`. Built-in `achievement.grant` takes `targetAchievement`. Host `extensions.actions` add commands; `run` is set-based and runs in-request. Point event triggers at host event types; grant/revoke triggers fire from the grant row.
