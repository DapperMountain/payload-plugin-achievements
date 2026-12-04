import type { Validate } from 'payload'

import { getAchievementOptions } from '../../../options-store.js'
import { collectionOf } from '../../../collections/helpers.js'
import {
  eventTypeRequiresActor,
  eventTypeRequiresMetric,
  eventTypeSubjectRelationTo,
  getEventTypeFlags,
} from '../../../services/achievement/eventTypeRequiresActor.js'
import { readLogSubject } from '../../../services/achievement/logSubject.js'
import { relationId } from '../../../services/achievement/relationId.js'
import { reqT } from '../../../translations/reqT.js'

export const validateActor: Validate = async (value, { data, req }) => {
  if (!req?.payload) return true
  const typeId = relationId((data as { type?: unknown } | undefined)?.type)
  if (!typeId) return true
  if (!(await eventTypeRequiresActor({ payload: req.payload, req, typeIdOrDoc: typeId }))) {
    return true
  }
  if (!relationId(value)) {
    return reqT(req, 'validationNeedsActor')
  }
  return true
}

export const validateMetric: Validate = async (value, { data, req }) => {
  if (!req?.payload) return true
  const typeId = relationId((data as { type?: unknown } | undefined)?.type)
  if (!typeId) return true
  if (!(await eventTypeRequiresMetric({ payload: req.payload, req, typeIdOrDoc: typeId }))) {
    return true
  }
  const metricId = relationId(value)
  if (!metricId) {
    return reqT(req, 'validationNeedsMetric')
  }

  const metric = (await req.payload.findByID({
    collection: collectionOf('metrics'),
    id: metricId,
    depth: 0,
    overrideAccess: true,
    req,
    select: { kind: true, name: true, slug: true },
  })) as { kind?: string | null; name?: string; slug?: string } | null

  if (metric && (metric.kind ?? 'stored') === 'computed') {
    return reqT(req, 'validationComputedMetricDelta')
  }

  return true
}

export const validateChange: Validate = async (value, { data, req }) => {
  if (!req?.payload) return true
  const typeId = relationId((data as { type?: unknown } | undefined)?.type)
  if (!typeId) return true
  if (!(await eventTypeRequiresMetric({ payload: req.payload, req, typeIdOrDoc: typeId }))) {
    return true
  }
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return reqT(req, 'validationNeedsChange')
  }
  return true
}

export const validateSubject: Validate = async (value, { data, req }) => {
  if (!req?.payload) return true
  const allowlist = getAchievementOptions().subjectCollections
  if (allowlist.length === 0) return true

  const typeId = relationId((data as { type?: unknown } | undefined)?.type)
  if (!typeId) return true

  const flags = await getEventTypeFlags({
    payload: req.payload,
    req,
    typeIdOrDoc: typeId,
  })
  const subject = readLogSubject(value)

  if (!flags.requiresSubject) {
    return true
  }

  if (!subject) {
    return reqT(req, 'validationNeedsSubject')
  }

  if (!allowlist.includes(subject.relationTo)) {
    return reqT(req, 'validationSubjectNotAllowlisted', { collection: subject.relationTo })
  }

  const allowed = await eventTypeSubjectRelationTo({
    payload: req.payload,
    req,
    typeIdOrDoc: typeId,
  })
  if (allowed.length > 0 && !allowed.includes(subject.relationTo)) {
    return reqT(req, 'validationSubjectNotAllowed', { collections: allowed.join(', ') })
  }

  return true
}
