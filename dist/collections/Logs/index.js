import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { catalogFilterOptions, metricLogFilterOptions } from '../fields/catalogFilter.js';
import { collectionAdmin, collectionOf, optionalFields, slugOf } from '../helpers.js';
import { getAchievementOptions } from '../../options-store.js';
import { scopeField, userField } from '../fields/index.js';
import { access } from './access/index.js';
import { validateActor, validateChange, validateMetric, validateSubject, } from './fields/validators.js';
import { hooks } from './hooks/index.js';
function subjectLogField(eventTypesSlug) {
    const collections = getAchievementOptions().subjectCollections;
    if (collections.length === 0)
        return null;
    return {
        name: 'subject',
        type: 'relationship',
        relationTo: collections,
        index: true,
        validate: validateSubject,
        label: tLabel('subject'),
        admin: {
            description: tLabel('hostDocumentThisEntryIsAboutPostComment'),
            components: {
                Field: {
                    path: '@dappermountain/payload-plugin-achievements/client#SubjectField',
                    clientProps: { eventTypesSlug, subjectCollections: collections },
                },
            },
        },
    };
}
/** Append-only occurrence log. `type` / `metric` are catalog relationships. */
export function buildLogsCollection() {
    const users = getAchievementOptions().usersCollectionSlug ?? 'users';
    const eventTypesSlug = collectionOf('eventTypes');
    const subjectField = subjectLogField(eventTypesSlug);
    return {
        slug: slugOf('logs'),
        labels: {
            singular: tLabel('achievementLog'),
            plural: tLabel('achievementLogs'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'id',
            defaultColumns: [
                'type',
                'user',
                'actor',
                ...(subjectField ? ['subject'] : []),
                'metric',
                'change',
                'createdAt',
            ],
            description: tEntityDescription('memberActivityHistoryGrantsRevokesScoreChangesTier'),
        }),
        fields: [
            ...optionalFields(scopeField()),
            userField(),
            {
                type: 'row',
                fields: [
                    {
                        name: 'type',
                        type: 'relationship',
                        relationTo: collectionOf('eventTypes'),
                        required: true,
                        index: true,
                        filterOptions: catalogFilterOptions,
                        label: tLabel('eventType'),
                        admin: {
                            width: '50%',
                            description: tLabel('whatKindOfThingHappened'),
                        },
                    },
                    {
                        name: 'actor',
                        type: 'relationship',
                        relationTo: users,
                        index: true,
                        validate: validateActor,
                        label: tLabel('actor'),
                        admin: {
                            width: '50%',
                            description: tLabel('whoCausedIt'),
                            components: {
                                Field: {
                                    path: '@dappermountain/payload-plugin-achievements/client#ActorField',
                                    clientProps: { eventTypesSlug },
                                },
                            },
                        },
                    },
                    {
                        name: 'metric',
                        type: 'relationship',
                        relationTo: collectionOf('metrics'),
                        filterOptions: metricLogFilterOptions,
                        validate: validateMetric,
                        label: tLabel('metric'),
                        admin: {
                            width: '50%',
                            description: tLabel('whichStoredScoreMovedComputedMetricsLikeDays'),
                            components: {
                                Field: {
                                    path: '@dappermountain/payload-plugin-achievements/client#MetricField',
                                    clientProps: { eventTypesSlug },
                                },
                            },
                        },
                    },
                    {
                        name: 'change',
                        type: 'number',
                        validate: validateChange,
                        label: tLabel('change'),
                        admin: {
                            width: '50%',
                            description: tLabel('howMuchItChangedForExample10Or'),
                            components: {
                                Field: {
                                    path: '@dappermountain/payload-plugin-achievements/client#MetricChangeField',
                                    clientProps: { eventTypesSlug },
                                },
                            },
                        },
                    },
                ],
            },
            ...(subjectField ? [subjectField] : []),
            {
                name: 'actorTiers',
                type: 'array',
                admin: {
                    readOnly: true,
                    description: tLabel('derivedLadderRankOfTheActorWhenThis'),
                },
                fields: [
                    ...optionalFields(scopeField()),
                    {
                        name: 'tier',
                        type: 'relationship',
                        relationTo: collectionOf('tiers'),
                        required: true,
                        label: tLabel('tier'),
                        admin: {
                            description: tLabel('whichLadderStepTheyHeld'),
                        },
                    },
                    {
                        name: 'rank',
                        type: 'number',
                        required: true,
                        label: tLabel('rank'),
                        admin: {
                            description: tLabel('ladderRankAtWriteTimeHigherIsFurther'),
                        },
                    },
                ],
            },
            {
                type: 'collapsible',
                label: tLabel('details'),
                admin: {
                    initCollapsed: true,
                    description: tLabel('extraDetailIfYouNeedIt'),
                },
                fields: [
                    {
                        name: 'reason',
                        type: 'text',
                        admin: {
                            description: tLabel('aShortNoteAboutWhyThisWasRecorded'),
                        },
                    },
                    {
                        name: 'data',
                        type: 'json',
                        label: tLabel('data'),
                        admin: {
                            description: tLabel('engineTransitionEnvelopeFromToEachIdSlug'),
                        },
                    },
                ],
            },
        ],
    };
}
