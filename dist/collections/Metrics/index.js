import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { collectionAdmin, collectionOf, columnsWithOptionalScope, optionalFields, slugOf } from '../helpers.js';
import { localizedNameField, scopeField } from '../fields/index.js';
import { catalogFilterOptions } from '../fields/catalogFilter.js';
import { elapsedSinceSelectOptions } from '../../extensions/elapsedSinceOptions.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
export function buildMetricsCollection() {
    return {
        slug: slugOf('metrics'),
        labels: {
            singular: tLabel('metric'),
            plural: tLabel('metrics'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'name',
            defaultColumns: columnsWithOptionalScope(['name', 'slug', 'kind', 'system', 'scope']),
            description: tEntityDescription('namedNumbersStoredMetricsAreScoreTotalsFrom'),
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
                name: 'kind',
                type: 'select',
                required: true,
                defaultValue: 'stored',
                label: tLabel('kind'),
                enumName: 'ach_metric_kind',
                options: [
                    { label: tLabel('storedLogDeltas'), value: 'stored' },
                    { label: tLabel('computed'), value: 'computed' },
                ],
                admin: {
                    description: tLabel('storedSumOfMetricDeltaLogsViaBalances'),
                },
            },
            {
                name: 'compute',
                type: 'select',
                defaultValue: 'elapsed',
                label: tLabel('compute'),
                enumName: 'ach_metric_compute',
                options: [{ label: tLabel('elapsedTime'), value: 'elapsed' }],
                admin: {
                    condition: (_, sibling) => sibling?.kind === 'computed',
                    description: tLabel('howThisNumberIsDerived'),
                },
            },
            {
                name: 'unit',
                type: 'select',
                defaultValue: 'days',
                label: tLabel('unit'),
                enumName: 'ach_metric_unit',
                options: [
                    { label: tLabel('seconds'), value: 'seconds' },
                    { label: tLabel('minutes'), value: 'minutes' },
                    { label: tLabel('hours'), value: 'hours' },
                    { label: tLabel('days'), value: 'days' },
                    { label: tLabel('years'), value: 'years' },
                ],
                admin: {
                    condition: (_, sibling) => sibling?.kind === 'computed' && sibling?.compute === 'elapsed',
                    description: tLabel('unitOfTheExposedNumberWholeUnitsSince'),
                },
            },
            {
                name: 'since',
                type: 'select',
                defaultValue: 'user-created-at',
                label: tLabel('since'),
                enumName: 'ach_metric_since',
                options: elapsedSinceSelectOptions(),
                admin: {
                    condition: (_, sibling) => sibling?.kind === 'computed' && sibling?.compute === 'elapsed',
                    description: tLabel('whichTimestampStartsTheClock'),
                },
            },
            {
                name: 'eventType',
                type: 'relationship',
                relationTo: collectionOf('eventTypes'),
                filterOptions: catalogFilterOptions,
                label: tLabel('firstEventType'),
                admin: {
                    condition: (_, sibling) => sibling?.kind === 'computed' &&
                        sibling?.compute === 'elapsed' &&
                        sibling?.since === 'first-event',
                    description: tLabel('eventTypeWhoseFirstLogStartsTheClock'),
                },
            },
            {
                name: 'system',
                type: 'checkbox',
                defaultValue: false,
                label: tLabel('system'),
                admin: {
                    readOnly: true,
                    description: tLabel('builtInMetricItCanTBeDeleted'),
                },
            },
        ],
    };
}
