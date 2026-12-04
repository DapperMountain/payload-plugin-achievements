import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { buildRuleTreeFields, localizedDescriptionField, localizedNameField, scopeField } from '../fields/index.js';
import { collectionAdmin, columnsWithOptionalScope, optionalFields, slugOf } from '../helpers.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
export function buildAchievementsCollection() {
    return {
        slug: slugOf('achievements'),
        labels: {
            singular: tLabel('achievementDefinition'),
            plural: tLabel('achievementDefinitions'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'name',
            defaultColumns: columnsWithOptionalScope(['name', 'slug', 'lifecycle', 'requiresReview', 'scope']),
            description: tEntityDescription('whatSomeoneCanEarnSetWhoSEligible'),
        }),
        fields: [
            ...optionalFields(scopeField()),
            {
                type: 'row',
                fields: [
                    localizedNameField({ width: '50%' }),
                    {
                        name: 'slug',
                        type: 'text',
                        required: true,
                        unique: true,
                        index: true,
                        label: tLabel('slug'),
                        admin: { width: '50%' },
                    },
                ],
            },
            localizedDescriptionField(),
            {
                name: 'metadata',
                type: 'json',
                label: tLabel('metadata'),
                admin: {
                    description: tLabel('optionalHostProductPayloadStructureOnlyShapeIs'),
                },
            },
            {
                name: 'lifecycle',
                type: 'select',
                required: true,
                defaultValue: 'once',
                label: tLabel('lifecycle'),
                options: [
                    { label: tLabel('once'), value: 'once' },
                    { label: tLabel('ongoing'), value: 'ongoing' },
                ],
                admin: {
                    description: tLabel('onceBinaryGrantCreateDeleteOngoingOneGrant'),
                },
            },
            {
                name: 'requiresReview',
                type: 'checkbox',
                defaultValue: true,
                label: tLabel('requiresReview'),
                admin: {
                    description: tLabel('whenTurnedOffAnyPendingRequestsForThis'),
                },
            },
            {
                name: 'eligibilityRules',
                type: 'group',
                label: tLabel('eligibilityRules'),
                admin: {
                    description: tLabel('whoMayRequestThisAchievementComposedParentsThat'),
                },
                fields: buildRuleTreeFields({ site: 'eligibility' }),
            },
            {
                name: 'completionRules',
                type: 'group',
                label: tLabel('completionRules'),
                admin: {
                    description: tLabel('whatThisAchievementIsMadeOfWhenEvery'),
                },
                fields: buildRuleTreeFields({ site: 'completion' }),
            },
        ],
    };
}
