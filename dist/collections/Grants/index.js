import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { collectionAdmin, collectionOf, columnsWithOptionalScope, optionalFields, slugOf } from '../helpers.js';
import { scopeField, userField } from '../fields/index.js';
import { getAchievementOptions } from '../../options-store.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
export function buildGrantsCollection() {
    const reconcileEndpoint = getAchievementOptions().endpoints?.reconcile;
    const reconcilePath = typeof reconcileEndpoint === 'string' && reconcileEndpoint.length > 0
        ? reconcileEndpoint.startsWith('/')
            ? reconcileEndpoint
            : `/${reconcileEndpoint}`
        : null;
    return {
        slug: slugOf('grants'),
        labels: {
            singular: tLabel('achievementGrant'),
            plural: tLabel('achievementGrants'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'title',
            defaultColumns: columnsWithOptionalScope(['title', 'user', 'status', 'completedAt', 'scope']),
            listSearchableFields: ['title'],
            description: tEntityDescription('whatSomeoneHasEarnedOneRowPerUser'),
            ...(reconcilePath
                ? {
                    components: {
                        beforeListTable: [
                            {
                                path: '@dappermountain/payload-plugin-achievements/client#ReconcileProgressionButton',
                                clientProps: { reconcilePath },
                            },
                        ],
                    },
                }
                : {}),
        }),
        fields: [
            {
                name: 'title',
                type: 'text',
                index: true,
                label: tLabel('title'),
                admin: {
                    readOnly: true,
                    description: tLabel('copiedFromTheAchievementNameForListsAnd'),
                },
            },
            ...optionalFields(scopeField()),
            userField(),
            {
                type: 'row',
                fields: [
                    {
                        name: 'achievement',
                        type: 'relationship',
                        relationTo: collectionOf('achievements'),
                        required: true,
                        index: true,
                        label: tLabel('achievement'),
                        admin: { width: '60%' },
                    },
                    {
                        name: 'completedAt',
                        type: 'date',
                        required: true,
                        defaultValue: () => new Date().toISOString(),
                        admin: {
                            width: '40%',
                            date: { pickerAppearance: 'dayAndTime' },
                        },
                    },
                ],
            },
            {
                name: 'status',
                type: 'select',
                required: true,
                defaultValue: 'active',
                index: true,
                label: tLabel('status'),
                options: [
                    { label: tLabel('active'), value: 'active' },
                    { label: tLabel('expired'), value: 'expired' },
                    { label: tLabel('superseded'), value: 'superseded' },
                ],
                admin: {
                    description: tLabel('standingForOngoingAchievementsOnceAchievementsStayActive'),
                },
            },
            {
                name: 'renewedAt',
                type: 'date',
                admin: {
                    date: { pickerAppearance: 'dayAndTime' },
                    description: tLabel('lastRenewTimeForAnOngoingGrant'),
                },
            },
            {
                name: 'supersededBy',
                type: 'relationship',
                relationTo: collectionOf('grants'),
                admin: {
                    description: tLabel('grantThatReplacedThisOneWhenStatusIs'),
                },
            },
            {
                name: 'note',
                type: 'textarea',
                label: tLabel('note'),
                admin: {
                    description: tLabel('optionalNoteAboutWhyThisWasGranted'),
                },
            },
        ],
    };
}
