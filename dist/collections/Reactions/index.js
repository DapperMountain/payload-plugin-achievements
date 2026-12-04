import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { actionSelectOptions, BUILTIN_GRANT_ACTION, getHostActions } from '../../extensions/actions.js';
import { catalogFilterOptions } from '../fields/catalogFilter.js';
import { whenSiblingEquals } from '../fields/whenSibling.js';
import { collectionAdmin, collectionOf, columnsWithOptionalScope, optionalFields, slugOf } from '../helpers.js';
import { scopeField } from '../fields/index.js';
import { access } from './access/index.js';
function hostActionParamFields() {
    const fields = [];
    for (const action of getHostActions()) {
        for (const field of action.fields ?? []) {
            fields.push(whenSiblingEquals(field, 'action', action.type));
        }
    }
    return fields;
}
export function buildReactionsCollection() {
    return {
        slug: slugOf('reactions'),
        labels: {
            singular: tLabel('achievementReaction'),
            plural: tLabel('achievementReactions'),
        },
        access: { ...access },
        admin: collectionAdmin({
            useAsTitle: 'name',
            defaultColumns: columnsWithOptionalScope(['name', 'trigger', 'action', 'enabled', 'scope']),
            description: tEntityDescription('whenAnEventIsLoggedOrAnAchievement'),
        }),
        fields: [
            ...optionalFields(scopeField()),
            {
                name: 'name',
                type: 'text',
                label: tLabel('name'),
                required: true,
                localized: true,
                index: true,
                admin: {
                    description: tLabel('adminLabelForThisReaction'),
                },
            },
            {
                name: 'enabled',
                type: 'checkbox',
                defaultValue: true,
                label: tLabel('enabled'),
                admin: {
                    description: tLabel('turnOffToKeepTheRowWithoutRunning'),
                },
            },
            {
                name: 'trigger',
                type: 'select',
                required: true,
                label: tLabel('trigger'),
                options: [
                    { label: tLabel('eventLogged'), value: 'event' },
                    { label: tLabel('achievementGranted'), value: 'achievement.granted' },
                    { label: tLabel('achievementRevoked'), value: 'achievement.revoked' },
                ],
                admin: {
                    description: tLabel('grantRevokeTriggersFireFromTheGrantRow'),
                },
            },
            {
                name: 'eventType',
                type: 'relationship',
                relationTo: collectionOf('eventTypes'),
                filterOptions: catalogFilterOptions,
                label: tLabel('eventType'),
                admin: {
                    condition: (_, sibling) => sibling?.trigger === 'event',
                    description: tLabel('whichLogTypeStartsThisReaction'),
                },
            },
            {
                name: 'achievement',
                type: 'relationship',
                relationTo: collectionOf('achievements'),
                filterOptions: catalogFilterOptions,
                label: tLabel('achievement'),
                admin: {
                    condition: (_, sibling) => sibling?.trigger === 'achievement.granted' || sibling?.trigger === 'achievement.revoked',
                    description: tLabel('whichAchievementGrantRevokeStartsThisReaction'),
                },
            },
            {
                name: 'action',
                type: 'select',
                required: true,
                label: tLabel('action'),
                options: actionSelectOptions(),
                admin: {
                    description: tLabel('setBasedCommandToRunHostsRegisterExtra'),
                },
            },
            {
                name: 'targetAchievement',
                type: 'relationship',
                relationTo: collectionOf('achievements'),
                filterOptions: catalogFilterOptions,
                admin: {
                    condition: (_, sibling) => sibling?.action === BUILTIN_GRANT_ACTION,
                    description: tLabel('achievementToGrantNoOpsIfTheyAlready'),
                },
            },
            ...hostActionParamFields(),
        ],
    };
}
