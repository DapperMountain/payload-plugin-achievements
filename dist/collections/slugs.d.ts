import type { LabelFunction } from 'payload';
import type { AchievementCollectionKey, AchievementPluginOptions } from '../types.js';
/**
 * Default slug prefix — always applied unless a per-collection `slugs` override is set.
 * Drives collection slug, REST `/api/{slug}`, and default DB table names.
 * Keeps plugin collections from colliding with host slugs.
 * Admin nav grouping is separate (`adminGroup`).
 */
export declare const DEFAULT_COLLECTION_PREFIX = "achievement";
/**
 * Base names combined with {@link DEFAULT_COLLECTION_PREFIX}.
 * Example: `definitions` → `achievement-definitions` (avoids `achievement-achievements`).
 */
export declare const DEFAULT_COLLECTION_BASE_SLUGS: Record<AchievementCollectionKey, string>;
/**
 * Default sidebar group — static locale map (not a `tLabel` function).
 * Payload's client collection config copies `admin.group` through without
 * resolving functions (unlike `admin.description`), which crashes RSC
 * serialization with "Functions cannot be passed directly to Client Components".
 */
export declare const DEFAULT_ADMIN_GROUP: Record<string, string>;
/**
 * Resolve final collection slugs from plugin options.
 * Per-key `collections.slugs` overrides are absolute (ignore `prefix`);
 * otherwise `${prefix}-${base}` with {@link DEFAULT_COLLECTION_PREFIX} when `prefix` is omitted.
 */
export declare function resolveCollectionSlugs(options?: AchievementPluginOptions): Record<AchievementCollectionKey, string>;
export type ResolvedAdminGroup = string | false | Record<string, string> | LabelFunction;
export declare function resolveAdminGroup(options?: AchievementPluginOptions): ResolvedAdminGroup;
//# sourceMappingURL=slugs.d.ts.map