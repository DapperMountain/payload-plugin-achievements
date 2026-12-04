import { tLabel } from '../../adminLabel.js';
import { getHostRuleTypeAdminEntries } from '../../extensions/registry.js';
import { getAchievementOptions } from '../../options-store.js';
import { catalogFilterOptions } from './catalogFilter.js';
import { collectionOf, slugOf } from '../helpers.js';
import { DEFAULT_COLLECTION_PREFIX } from '../slugs.js';
import { whenSiblingEquals } from './whenSibling.js';
function combinatorField(visibleWhenGroup) {
    return {
        name: 'combinator',
        type: 'select',
        required: true,
        defaultValue: 'and',
        options: [
            { label: tLabel('allOfThese'), value: 'and' },
            { label: tLabel('anyOfThese'), value: 'or' },
        ],
        ...(visibleWhenGroup
            ? { admin: { condition: (_, sibling) => sibling?.type === 'group' } }
            : {}),
    };
}
function hostRuleTypeOptions() {
    return getHostRuleTypeAdminEntries().map((rule) => ({
        label: rule.label ?? rule.type,
        value: rule.type,
    }));
}
function hostRuleParamFields() {
    const fields = [];
    for (const rule of getHostRuleTypeAdminEntries()) {
        for (const field of rule.fields ?? []) {
            fields.push(whenSiblingEquals(field, 'type', rule.type));
        }
    }
    return fields;
}
function ruleTypeSelect(includeGroup) {
    return {
        name: 'type',
        type: 'select',
        required: true,
        label: tLabel('type'),
        options: [
            { label: tLabel('tierAtLeast'), value: 'tier-at-least' },
            { label: tLabel('achievementComplete'), value: 'achievement-complete' },
            { label: tLabel('metricMinimum'), value: 'metric-minimum' },
            { label: tLabel('eventCount'), value: 'event-count' },
            ...hostRuleTypeOptions(),
            ...(includeGroup ? [{ label: tLabel('group'), value: 'group' }] : []),
        ],
    };
}
function ruleParamFields() {
    return [
        {
            name: 'tier',
            type: 'relationship',
            relationTo: collectionOf('tiers'),
            filterOptions: catalogFilterOptions,
            label: tLabel('tier'),
            admin: {
                condition: (_, sibling) => sibling?.type === 'tier-at-least',
                description: tLabel('theyMustBeAtLeastThisTier'),
            },
        },
        {
            name: 'achievement',
            type: 'relationship',
            relationTo: collectionOf('achievements'),
            filterOptions: catalogFilterOptions,
            label: tLabel('achievement'),
            admin: {
                condition: (_, sibling) => sibling?.type === 'achievement-complete',
                description: tLabel('theyMustAlreadyHaveThisAchievement'),
            },
        },
        {
            name: 'metric',
            type: 'relationship',
            relationTo: collectionOf('metrics'),
            filterOptions: catalogFilterOptions,
            label: tLabel('metric'),
            admin: {
                condition: (_, sibling) => sibling?.type === 'metric-minimum',
                description: tLabel('whichScoreToCheck'),
            },
        },
        {
            name: 'minimum',
            type: 'number',
            label: tLabel('minimum'),
            admin: {
                condition: (_, sibling) => sibling?.type === 'metric-minimum',
                description: tLabel('theyNeedAtLeastThisMuch'),
            },
        },
        {
            name: 'eventType',
            type: 'relationship',
            relationTo: collectionOf('eventTypes'),
            filterOptions: catalogFilterOptions,
            label: tLabel('eventType'),
            admin: {
                condition: (_, sibling) => sibling?.type === 'event-count',
                description: tLabel('eventTypeToCount'),
            },
        },
        {
            name: 'count',
            type: 'number',
            label: tLabel('count'),
            admin: {
                condition: (_, sibling) => sibling?.type === 'event-count',
                description: tLabel('howManyTimesItNeedsToHaveHappened'),
            },
        },
        {
            name: 'actorTier',
            type: 'relationship',
            relationTo: collectionOf('tiers'),
            filterOptions: catalogFilterOptions,
            label: tLabel('actorTier'),
            admin: {
                condition: (_, sibling) => sibling?.type === 'event-count',
                description: tLabel('onlyCountEventsWhoseActorHeldAtLeast'),
            },
        },
        ...hostRuleParamFields(),
    ];
}
function buildRuleLeafFields() {
    return [ruleTypeSelect(false), ...ruleParamFields()];
}
/**
 * Postgres truncates identifiers over 63 chars. Nested `rules` arrays under
 * eligibility / completion / unlock groups exceed that when Payload auto-names
 * tables — set explicit `dbName` values derived from `collections.prefix`.
 *
 * Nested group rules use `${dbName}_g`.
 */
export const POSTGRES_IDENTIFIER_MAX = 63;
const PARENT_ID_INDEX_SUFFIX = '_parent_id_idx';
/** Nested group-rules array suffix; keep short and stable. */
const NESTED_RULES_DB_SUFFIX = '_g';
const RULE_ARRAY_SITES = {
    eligibility: { role: 'elig_rules', parent: 'achievements' },
    completion: { role: 'comp_rules', parent: 'achievements' },
    unlock: { role: 'unlock_rules', parent: 'tiers' },
};
/** Resolved `collections.prefix` (default `achievement`). */
export function resolvedCollectionsPrefix() {
    const options = getAchievementOptions();
    const raw = options.collections?.prefix ?? options.slugPrefix;
    if (typeof raw === 'string' && raw.trim())
        return raw.trim();
    return DEFAULT_COLLECTION_PREFIX;
}
/** Collection slug → default SQL table name (hyphens → underscores). */
export function collectionTableName(key) {
    return slugOf(key).replace(/-/g, '_');
}
/** Lowercase snake_case segment that starts with a letter. */
export function sanitizeDbIdentifierSegment(value) {
    const cleaned = value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');
    if (!cleaned)
        return 'x';
    if (!/^[a-z]/.test(cleaned))
        return `p_${cleaned}`;
    return cleaned;
}
/**
 * Identifier length when Payload joins parent table + `dbName` + `_parent_id_idx`.
 */
export function ruleArrayIdentifierLength(dbName, parentTable) {
    return parentTable.length + 1 + dbName.length + PARENT_ID_INDEX_SUFFIX.length;
}
/**
 * Max outer `dbName` length so nested `${dbName}_g` still fits under Postgres.
 */
export function maxRuleArrayDbNameLength(parentTable) {
    return (POSTGRES_IDENTIFIER_MAX -
        parentTable.length -
        1 -
        PARENT_ID_INDEX_SUFFIX.length -
        NESTED_RULES_DB_SUFFIX.length);
}
/**
 * Stable array `dbName` for a rule-tree embed: `${prefix}_${role}`, truncating
 * the prefix segment when a long custom prefix would exceed Postgres limits.
 */
export function ruleArrayDbName(site) {
    const { role, parent } = RULE_ARRAY_SITES[site];
    const parentTable = collectionTableName(parent);
    const maxLen = maxRuleArrayDbNameLength(parentTable);
    const prefix = sanitizeDbIdentifierSegment(resolvedCollectionsPrefix());
    const sep = '_';
    const maxPrefixLen = maxLen - sep.length - role.length;
    if (maxPrefixLen < 1) {
        throw new Error(`Rule array role "${role}" cannot fit under parent table "${parentTable}" (Postgres ${POSTGRES_IDENTIFIER_MAX}-char limit).`);
    }
    let prefixPart = prefix;
    if (prefixPart.length > maxPrefixLen) {
        prefixPart = prefixPart.slice(0, maxPrefixLen).replace(/_+$/g, '');
        if (!prefixPart || !/^[a-z]/.test(prefixPart)) {
            prefixPart = `p${prefixPart}`.replace(/[^a-z0-9_]/g, '').slice(0, maxPrefixLen);
        }
    }
    const dbName = `${prefixPart}${sep}${role}`;
    assertSafeRuleArrayDbName(dbName, parentTable);
    return dbName;
}
export function assertSafeRuleArrayDbName(dbName, parentTable) {
    if (!/^[a-z][a-z0-9_]*$/.test(dbName)) {
        throw new Error(`Rule array dbName "${dbName}" must be a lowercase snake_case Postgres identifier starting with a letter.`);
    }
    const nested = `${dbName}${NESTED_RULES_DB_SUFFIX}`;
    const length = ruleArrayIdentifierLength(nested, parentTable);
    if (length > POSTGRES_IDENTIFIER_MAX) {
        throw new Error(`Rule array dbName "${dbName}" is too long (${length} > ${POSTGRES_IDENTIFIER_MAX} with parent "${parentTable}" + nested suffix).`);
    }
}
/**
 * Top-level rule group: combinator + rules, with one nested group level.
 * `dbName` comes from {@link ruleArrayDbName} for {@link BuildRuleTreeFieldsArgs.site}.
 */
export function buildRuleTreeFields(args) {
    const dbName = ruleArrayDbName(args.site);
    const nestedDbName = `${dbName}${NESTED_RULES_DB_SUFFIX}`;
    return [
        combinatorField(),
        {
            name: 'rules',
            type: 'array',
            dbName,
            labels: { singular: tLabel('rule'), plural: tLabel('rules') },
            fields: [
                ruleTypeSelect(true),
                ...ruleParamFields(),
                combinatorField(true),
                {
                    name: 'rules',
                    type: 'array',
                    dbName: nestedDbName,
                    labels: { singular: tLabel('rule'), plural: tLabel('rules') },
                    admin: { condition: (_, sibling) => sibling?.type === 'group' },
                    fields: buildRuleLeafFields(),
                },
            ],
        },
    ];
}
/** @deprecated Use {@link buildRuleTreeFields}. */
export function buildRuleRowFields(args) {
    return buildRuleTreeFields(args);
}
