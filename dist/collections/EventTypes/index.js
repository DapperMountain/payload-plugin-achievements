import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { getAchievementOptions } from '../../options-store.js';
import { collectionAdmin, collectionOf, columnsWithOptionalScope, optionalFields, slugOf } from '../helpers.js';
import { localizedNameField, scopeField } from '../fields/index.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
function subjectCatalogFields() {
    const collections = getAchievementOptions().subjectCollections;
    if (collections.length === 0)
        return [];
    return [
        {
            name: 'requiresSubject',
            type: 'checkbox',
            defaultValue: false,
            label: tLabel('requiresASubject'),
            admin: {
                description: tLabel('turnThisOnWhenTheLogPointsAt'),
            },
        },
        {
            name: 'subjectRelationTo',
            type: 'select',
            hasMany: true,
            options: collections.map((slug) => ({ label: slug, value: slug })),
            admin: {
                condition: (_, siblingData) => Boolean(siblingData?.requiresSubject),
                description: tLabel('whichHostCollectionsThisTypeMayReferenceLeave'),
            },
        },
    ];
}
export function buildEventTypesCollection() {
    const subjectFields = subjectCatalogFields();
    return {
        slug: slugOf('eventTypes'),
        labels: {
            singular: tLabel('eventType2'),
            plural: tLabel('eventTypes'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'name',
            defaultColumns: columnsWithOptionalScope([
                'name',
                'slug',
                'requiresActor',
                'snapshotActorTiers',
                'requiresMetric',
                ...(subjectFields.length > 0 ? ['requiresSubject'] : []),
                'system',
                'scope',
            ]),
            description: tEntityDescription('namesForThingsThatCanHappenAndShow'),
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
            {
                name: 'requiresActor',
                type: 'checkbox',
                defaultValue: false,
                label: tLabel('requiresAnActor'),
                admin: {
                    description: tLabel('turnThisOnWhenSomeoneElseCausedThe'),
                },
            },
            {
                name: 'snapshotActorTiers',
                type: 'checkbox',
                defaultValue: false,
                label: tLabel('snapshotActorTiers'),
                admin: {
                    description: tLabel('whenThisEntryIsLoggedStoreTheActor'),
                },
            },
            {
                name: 'requiresMetric',
                type: 'checkbox',
                defaultValue: false,
                label: tLabel('adjustsAMetric'),
                admin: {
                    description: tLabel('turnThisOnWhenTheEntryChangesA'),
                },
            },
            ...subjectFields,
            {
                name: 'system',
                type: 'checkbox',
                defaultValue: false,
                label: tLabel('system'),
                admin: {
                    readOnly: true,
                    description: tLabel('builtInTypeItCanTBeDeleted'),
                },
            },
            {
                name: 'logs',
                type: 'join',
                collection: collectionOf('logs'),
                on: 'type',
                admin: { allowCreate: false, defaultColumns: ['user', 'createdAt'] },
            },
        ],
    };
}
