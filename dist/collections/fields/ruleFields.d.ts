import type { Field } from 'payload';
import type { AchievementCollectionKey } from '../../types.js';
/**
 * Postgres truncates identifiers over 63 chars. Nested `rules` arrays under
 * eligibility / completion / unlock groups exceed that when Payload auto-names
 * tables — set explicit `dbName` values derived from `collections.prefix`.
 *
 * Nested group rules use `${dbName}_g`.
 */
export declare const POSTGRES_IDENTIFIER_MAX = 63;
/** Where a rule tree is embedded — drives parent table + role segment. */
export type RuleArraySite = 'eligibility' | 'completion' | 'unlock';
export type BuildRuleTreeFieldsArgs = {
    /** Embed site — unique `dbName` is derived from `collections.prefix` + role. */
    site: RuleArraySite;
};
/** Resolved `collections.prefix` (default `achievement`). */
export declare function resolvedCollectionsPrefix(): string;
/** Collection slug → default SQL table name (hyphens → underscores). */
export declare function collectionTableName(key: AchievementCollectionKey): string;
/** Lowercase snake_case segment that starts with a letter. */
export declare function sanitizeDbIdentifierSegment(value: string): string;
/**
 * Identifier length when Payload joins parent table + `dbName` + `_parent_id_idx`.
 */
export declare function ruleArrayIdentifierLength(dbName: string, parentTable: string): number;
/**
 * Max outer `dbName` length so nested `${dbName}_g` still fits under Postgres.
 */
export declare function maxRuleArrayDbNameLength(parentTable: string): number;
/**
 * Stable array `dbName` for a rule-tree embed: `${prefix}_${role}`, truncating
 * the prefix segment when a long custom prefix would exceed Postgres limits.
 */
export declare function ruleArrayDbName(site: RuleArraySite): string;
export declare function assertSafeRuleArrayDbName(dbName: string, parentTable: string): void;
/**
 * Top-level rule group: combinator + rules, with one nested group level.
 * `dbName` comes from {@link ruleArrayDbName} for {@link BuildRuleTreeFieldsArgs.site}.
 */
export declare function buildRuleTreeFields(args: BuildRuleTreeFieldsArgs): Field[];
/** @deprecated Use {@link buildRuleTreeFields}. */
export declare function buildRuleRowFields(args: BuildRuleTreeFieldsArgs): Field[];
//# sourceMappingURL=ruleFields.d.ts.map