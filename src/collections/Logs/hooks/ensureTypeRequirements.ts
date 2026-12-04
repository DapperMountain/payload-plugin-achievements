import type { CollectionBeforeValidateHook } from 'payload'

import { getAchievementOptions } from '../../../options-store.js'
import { collectionOf } from '../../../collections/helpers.js'
import {
  eventTypeSubjectRelationTo,
  getEventTypeFlags,
} from '../../../services/achievement/eventTypeRequiresActor.js'
import { readLogSubject } from '../../../services/achievement/logSubject.js'
import { relationId } from '../../../services/achievement/relationId.js'
import { throwApiError } from '../../../translations/reqT.js'

export const ensureTypeRequirements: CollectionBeforeValidateHook = async ({ data, req }) => {
  if (!data) return data

  const typeId = relationId((data as { type?: unknown }).type)
  if (!typeId) return data

  const flags = await getEventTypeFlags({
    payload: req.payload,
    req,
    typeIdOrDoc: typeId,
  })

  if (flags.requiresActor && !relationId((data as { actor?: unknown }).actor)) {
    throwApiError(req, 'validationNeedsActor', 400)
  }

  if (flags.requiresMetric) {
    const metricId = relationId((data as { metric?: unknown }).metric)
    if (!metricId) {
      throwApiError(req, 'validationNeedsMetric', 400)
    }
    const change = (data as { change?: unknown }).change
    if (typeof change !== 'number' || Number.isNaN(change)) {
      throwApiError(req, 'validationNeedsChange', 400)
    }

    const metric = (await req.payload.findByID({
      collection: collectionOf('metrics'),
      id: metricId,
      depth: 0,
      overrideAccess: true,
      req,
      select: { kind: true },
    })) as { kind?: string | null } | null

    if (metric && (metric.kind ?? 'stored') === 'computed') {
      throwApiError(req, 'validationComputedMetricDelta', 400)
    }
  }

  if (flags.requiresSubject && getAchievementOptions().subjectCollections.length > 0) {
    const subject = readLogSubject((data as { subject?: unknown }).subject)
    if (!subject) {
      throwApiError(req, 'validationNeedsSubject', 400)
    }

    const allowed = await eventTypeSubjectRelationTo({
      payload: req.payload,
      req,
      typeIdOrDoc: typeId,
    })
    if (allowed.length > 0 && !allowed.includes(subject.relationTo)) {
      throwApiError(req, 'validationSubjectNotAllowed', 400, {
        collections: allowed.join(', '),
      })
    }
  }

  return data
}
