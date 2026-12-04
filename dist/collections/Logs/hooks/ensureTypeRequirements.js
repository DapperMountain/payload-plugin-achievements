import { getAchievementOptions } from '../../../options-store.js';
import { collectionOf } from '../../../collections/helpers.js';
import { eventTypeSubjectRelationTo, getEventTypeFlags, } from '../../../services/achievement/eventTypeRequiresActor.js';
import { readLogSubject } from '../../../services/achievement/logSubject.js';
import { relationId } from '../../../services/achievement/relationId.js';
import { throwApiError } from '../../../translations/reqT.js';
export const ensureTypeRequirements = async ({ data, req }) => {
    if (!data)
        return data;
    const typeId = relationId(data.type);
    if (!typeId)
        return data;
    const flags = await getEventTypeFlags({
        payload: req.payload,
        req,
        typeIdOrDoc: typeId,
    });
    if (flags.requiresActor && !relationId(data.actor)) {
        throwApiError(req, 'validationNeedsActor', 400);
    }
    if (flags.requiresMetric) {
        const metricId = relationId(data.metric);
        if (!metricId) {
            throwApiError(req, 'validationNeedsMetric', 400);
        }
        const change = data.change;
        if (typeof change !== 'number' || Number.isNaN(change)) {
            throwApiError(req, 'validationNeedsChange', 400);
        }
        const metric = (await req.payload.findByID({
            collection: collectionOf('metrics'),
            id: metricId,
            depth: 0,
            overrideAccess: true,
            req,
            select: { kind: true },
        }));
        if (metric && (metric.kind ?? 'stored') === 'computed') {
            throwApiError(req, 'validationComputedMetricDelta', 400);
        }
    }
    if (flags.requiresSubject && getAchievementOptions().subjectCollections.length > 0) {
        const subject = readLogSubject(data.subject);
        if (!subject) {
            throwApiError(req, 'validationNeedsSubject', 400);
        }
        const allowed = await eventTypeSubjectRelationTo({
            payload: req.payload,
            req,
            typeIdOrDoc: typeId,
        });
        if (allowed.length > 0 && !allowed.includes(subject.relationTo)) {
            throwApiError(req, 'validationSubjectNotAllowed', 400, {
                collections: allowed.join(', '),
            });
        }
    }
    return data;
};
