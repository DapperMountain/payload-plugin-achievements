import type { Config } from 'payload';
import type { AchievementPluginOptions } from './types.js';
import { resolveCollectionSlugs } from './collections/slugs.js';
export declare const DEFAULT_USERS_COLLECTION = "users";
export declare const DEFAULT_ME_ENDPOINT_PATH = "/achievements/me";
export declare const DEFAULT_LEADERBOARD_ENDPOINT_PATH = "/achievements/leaderboard";
export declare const DEFAULT_RECONCILE_ENDPOINT_PATH = "/achievements/reconcile";
export type ResolvedAchievementOptions = Omit<AchievementPluginOptions, 'users' | 'endpoints' | 'subjects'> & {
    enabled: boolean;
    seedSystemCatalog: boolean;
    usersCollectionSlug: string;
    users: {
        includeJoins: boolean;
    };
    /** Host collections allowed as polymorphic log subjects (empty = feature off). */
    subjectCollections: string[];
    /** Resolved collection slug map (after prefix + overrides). */
    collectionSlugs: ReturnType<typeof resolveCollectionSlugs>;
    /** Admin nav group for plugin collections (`false` = ungrouped). */
    adminGroup: import('./collections/slugs.js').ResolvedAdminGroup;
    endpoints: {
        me: string | false;
        leaderboard: string | false;
        reconcile: string | false;
    };
};
/**
 * Unique, non-empty collection slugs from plugin `subjects.collections`.
 * `'all'` is a plugin-wrap sentinel — returns `[]` until {@link resolveSubjectCollectionsFromConfig}.
 */
export declare function resolveSubjectCollections(options?: AchievementPluginOptions): string[];
/**
 * Resolve log subject allowlist against the host Payload config.
 * `'all'` = host collections except this plugin’s slugs and anything prefixed `payload-`.
 */
export declare function resolveSubjectCollectionsFromConfig(options: AchievementPluginOptions | undefined, config: Pick<Config, 'collections'>): string[];
export declare function resolveMeEndpointPath(me?: string | false): string | false;
export declare function resolveLeaderboardEndpointPath(path?: string | false): string | false;
export declare function resolveReconcileEndpointPath(path?: string | false): string | false;
export declare function resolveOptions(options?: AchievementPluginOptions): ResolvedAchievementOptions;
//# sourceMappingURL=defaults.d.ts.map