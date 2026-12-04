import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { collectionAdmin, collectionOf, optionalFields, slugOf } from '../helpers.js';
import { scopeField, userField } from '../fields/index.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
export function buildTierRequestsCollection() {
    return {
        slug: slugOf('tierRequests'),
        labels: {
            singular: tLabel('tierRequest'),
            plural: tLabel('tierRequests'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'id',
            defaultColumns: ['user', 'tier', 'status', 'createdAt'],
            description: tEntityDescription('whenAMemberHasMetATierS'),
        }),
        fields: [
            ...optionalFields(scopeField()),
            userField(),
            {
                name: 'tier',
                type: 'relationship',
                relationTo: collectionOf('tiers'),
                required: true,
                index: true,
                label: tLabel('tier'),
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
