import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { collectionAdmin, collectionOf, optionalFields, slugOf } from '../helpers.js';
import { scopeField, userField } from '../fields/index.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
export function buildAchievementRequestsCollection() {
    return {
        slug: slugOf('achievementRequests'),
        labels: {
            singular: tLabel('achievementRequest'),
            plural: tLabel('achievementRequests'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'id',
            defaultColumns: ['user', 'achievement', 'status', 'createdAt'],
            description: tEntityDescription('whenSomeoneAsksToEarnAnAchievementWe'),
        }),
        fields: [
            ...optionalFields(scopeField()),
            userField(),
            {
                name: 'achievement',
                type: 'relationship',
                relationTo: collectionOf('achievements'),
                required: true,
                index: true,
                label: tLabel('achievement'),
            },
            {
                name: 'status',
                type: 'select',
                required: true,
                defaultValue: 'pending',
                label: tLabel('status'),
                options: [
                    { label: tLabel('pending'), value: 'pending' },
                    { label: tLabel('approved'), value: 'approved' },
                    { label: tLabel('rejected'), value: 'rejected' },
                ],
            },
            {
                name: 'note',
                type: 'textarea',
                label: tLabel('note'),
                admin: {
                    description: tLabel('optionalNoteFromTheRequesterOrReviewer'),
                },
            },
        ],
    };
}
