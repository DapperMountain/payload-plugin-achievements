import { collectionAdmin, collectionOf, columnsWithOptionalScope, optionalFields, slugOf } from '../helpers.js';
import { scopeField, userField } from '../fields/index.js';
import { getAchievementOptions } from '../../options-store.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
export function buildGrantsCollection() {
    const reconcilePath = getAchievementOptions().endpoints?.reconcile;
    const apiPath = typeof reconcilePath === 'string' && reconcilePath.length > 0
        ? `/api${reconcilePath.startsWith('/') ? reconcilePath : `/${reconcilePath}`}`
        : null;
    return {
        slug: slugOf('grants'),
        labels: {
            singular: 'Achievement Grant',
            plural: 'Achievement Grants',
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'title',
            defaultColumns: columnsWithOptionalScope(['title', 'user', 'status', 'completedAt', 'scope']),
            listSearchableFields: ['title'],
            description: 'What someone has earned — one row per user and achievement (+ scope). Creating or deleting a grant updates logs and composed progression. Ongoing definitions keep the row and change status instead of deleting.',
            ...(apiPath
                ? {
                    components: {
                        beforeListTable: [
                            {
                                path: '@dappermountain/payload-plugin-achievements/client#ReconcileProgressionButton',
                                clientProps: { reconcilePath: apiPath },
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
                admin: {
                    readOnly: true,
                    description: 'Copied from the achievement name for lists and search.',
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
                options: [
                    { label: 'Active', value: 'active' },
                    { label: 'Expired', value: 'expired' },
                    { label: 'Superseded', value: 'superseded' },
                ],
                admin: {
                    description: 'Standing for ongoing achievements. Once achievements stay active until the grant is deleted. Prefer renew / expire / supersede helpers over editing this by hand.',
                },
            },
            {
                name: 'renewedAt',
                type: 'date',
                admin: {
                    date: { pickerAppearance: 'dayAndTime' },
                    description: 'Last renew time for an ongoing grant.',
                },
            },
            {
                name: 'supersededBy',
                type: 'relationship',
                relationTo: collectionOf('grants'),
                admin: {
                    description: 'Grant that replaced this one when status is superseded.',
                },
            },
            {
                name: 'note',
                type: 'textarea',
                admin: { description: 'Optional note about why this was granted.' },
            },
        ],
    };
}
