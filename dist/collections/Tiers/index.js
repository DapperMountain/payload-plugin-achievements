import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { collectionAdmin, columnsWithOptionalScope, optionalFields, slugOf } from '../helpers.js';
import { buildRuleTreeFields, localizedDescriptionField, localizedNameField, scopeField } from '../fields/index.js';
import { getAchievementOptions } from '../../options-store.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
export function buildTiersCollection() {
    const mediaCollection = getAchievementOptions().mediaCollection?.trim();
    return {
        slug: slugOf('tiers'),
        labels: {
            singular: tLabel('tier'),
            plural: tLabel('tiers'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'name',
            defaultColumns: columnsWithOptionalScope(['name', 'slug', 'rank', 'requiresReview', 'scope']),
            description: tEntityDescription('unlockRulesDecideWhenSomeoneReachesThisStep'),
        }),
        fields: [
            ...optionalFields(scopeField()),
            {
                type: 'row',
                fields: [
                    localizedNameField({ width: '40%' }),
                    {
                        name: 'slug',
                        type: 'text',
                        required: true,
                        unique: true,
                        index: true,
                        label: tLabel('slug'),
                        admin: { width: '35%' },
                    },
                    {
                        name: 'rank',
                        type: 'number',
                        required: true,
                        defaultValue: 0,
                        label: tLabel('rank'),
                        admin: {
                            width: '25%',
                            description: tLabel('lowerNumbersAreEarlierOnTheLadder0'),
                        },
                    },
                ],
            },
            localizedDescriptionField(),
            {
                type: 'row',
                fields: [
                    {
                        name: 'icon',
                        type: 'text',
                        label: tLabel('icon'),
                        admin: {
                            width: mediaCollection ? '50%' : '100%',
                            description: tLabel('optionalLucideIconForTheRankLadderWhen'),
                            components: {
                                Field: '@dappermountain/payload-plugin-achievements/client#LucideIconField',
                            },
                        },
                    },
                    ...(mediaCollection
                        ? [
                            {
                                name: 'image',
                                type: 'upload',
                                relationTo: mediaCollection,
                                label: tLabel('image'),
                                admin: {
                                    width: '50%',
                                    description: tLabel('optionalBadgeImageWinsOverIconWhenBoth'),
                                },
                            },
                        ]
                        : []),
                ],
            },
            {
                name: 'requiresReview',
                type: 'checkbox',
                defaultValue: false,
                label: tLabel('requiresReview'),
                admin: {
                    description: tLabel('whenEnabledUnlockRulesAloneAreNotEnough'),
                },
            },
            {
                name: 'unlockRules',
                type: 'group',
                label: tLabel('unlockRules'),
                admin: {
                    description: tLabel('rulesThatMustPassToUnlockThisTier'),
                },
                fields: buildRuleTreeFields({ site: 'unlock' }),
            },
        ],
    };
}
