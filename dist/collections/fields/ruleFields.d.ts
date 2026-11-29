import type { Field } from 'payload';
/**
 * Postgres truncates identifiers over 63 chars. Nested `rules` arrays under
 * `eligibilityRules` / `completionRules` / `unlockRules` exceed that when
 * Payload auto-names tables — set explicit short `dbName` values instead.
 *
 * Call sites must pass a **unique** `dbName` (plugin-wide). Nested group rules
 * use `${dbName}_g` so one prefix yields two unique table names.
 */
export declare const POSTGRES_IDENTIFIER_MAX = 63;
export type BuildRuleTreeFieldsArgs = {
    /**
     * Short, unique Postgres table name for the outer `rules` array.
     * Nested group `rules` become `${dbName}_g`. Must stay unique across the plugin.
     */
    dbName: string;
};
/**
 * Worst-case identifier length when Payload prefixes `dbName` with the parent
 * collection table and appends `_parent_id_idx` / `_parent_id_fk`.
 */
export declare function ruleArrayIdentifierLength(dbName: string, parentTable?: string): number;
export declare function assertSafeRuleArrayDbName(dbName: string): void;
/**
 * Top-level rule group: combinator + rules, with one nested group level.
 * Pass a unique short {@link BuildRuleTreeFieldsArgs.dbName} per embed site.
 */
export declare function buildRuleTreeFields(args: BuildRuleTreeFieldsArgs): Field[];
/** @deprecated Use {@link buildRuleTreeFields}. */
export declare function buildRuleRowFields(args: BuildRuleTreeFieldsArgs): Field[];
//# sourceMappingURL=ruleFields.d.ts.map