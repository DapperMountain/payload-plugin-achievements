import { tEntityDescription, tLabel } from '../../adminLabel.js';
import { collectionAdmin, collectionOf, columnsWithOptionalScope, optionalFields, slugOf, } from '../helpers.js';
import { scopeField, userField } from '../fields/index.js';
import { access } from './access/index.js';
import { hooks } from './hooks/index.js';
export function buildMetricBalancesCollection() {
    return {
        slug: slugOf('metricBalances'),
        labels: {
            singular: tLabel('metricBalance'),
            plural: tLabel('metricBalances'),
        },
        access: { ...access },
        hooks,
        admin: collectionAdmin({
            useAsTitle: 'key',
            defaultColumns: columnsWithOptionalScope(['metric', 'user', 'value', 'scope', 'updatedAt']),
            description: tEntityDescription('storedMetricTotalsPerUserAndScopeUpdated'),
        }),
        fields: [
            userField(),
            ...optionalFields(scopeField()),
            {
                name: 'metric',
                type: 'relationship',
                relationTo: collectionOf('metrics'),
                required: true,
                index: true,
                label: tLabel('metric'),
            },
            {
                name: 'value',
                type: 'number',
                required: true,
                defaultValue: 0,
                index: true,
                admin: {
                    description: tLabel('currentTotalSumOfMetricDeltaChanges'),
                },
            },
            {
                name: 'key',
                type: 'text',
                required: true,
                unique: true,
                index: true,
                admin: {
                    readOnly: true,
                    description: tLabel('stableUniqueKeyUserScopeMetric'),
                },
            },
        ],
    };
}
