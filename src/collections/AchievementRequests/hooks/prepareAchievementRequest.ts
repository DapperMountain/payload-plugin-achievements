import type {
  CollectionAfterChangeHook,
  CollectionBeforeValidateHook,
  PayloadRequest,
} from 'payload'
import { APIError } from 'payload'

import { collectionOf } from '../../../collections/helpers.js'
import { CTX_SYSTEM_REQUEST } from '../../../services/achievement/contextFlags.js'
import { evaluateRules, ruleGroupHasProgressRequirements, type RuleGroup } from '../../../services/achievement/evaluateRules.js'
import { grantAchievement } from '../../../services/achievement/submitAchievementRequest.js'
import { relationId } from '../../../services/achievement/relationId.js'
import { throwApiError } from '../../../translations/reqT.js'

type AchievementDoc = {
  id: string
  slug?: string
  eligibilityRules?: RuleGroup | Record<string, unknown>[]
  completionRules?: RuleGroup | Record<string, unknown>[]
  requiresReview?: boolean
}

function scopeIdOf(data: Record<string, unknown> | undefined): string | null {
  const scope = data?.scope
  if (!scope) return null
  return relationId(scope)
}

async function resolveAchievement(args: {
  req: PayloadRequest
  data: Record<string, unknown>
}): Promise<AchievementDoc> {
  const achievementId = relationId(args.data.achievement)
  if (!achievementId) {
    throwApiError(args.req, 'errorAchievementRequired', 400)
  }

  const doc = (await args.req.payload.findByID({
    collection: collectionOf('achievements'),
    id: achievementId,
    depth: 0,
    overrideAccess: true,
    req: args.req,
  })) as AchievementDoc | null
  if (!doc) throwApiError(args.req, 'errorUnknownAchievement', 400, { id: achievementId })
  return doc
}

/**
 * Create: bind the requesting user, enforce eligibility,
 * auto-approve when the definition does not require review.
 * Update: status transitions handled in afterChange.
 */
export const prepareAchievementRequest: CollectionBeforeValidateHook = async ({
  data,
  operation,
  req,
  originalDoc,
}) => {
  if (!data) return data

  if (operation === 'create') {
    const system = Boolean(req.context?.[CTX_SYSTEM_REQUEST])

    if (!system) {
      const userId = req.user?.id
      if (typeof userId !== 'string') throw new APIError('Unauthorized', 401)
      data.user = userId
    } else {
      const bound = relationId((data as { user?: unknown }).user)
      if (!bound) throwApiError(req, 'errorUserRequired', 400)
      data.user = bound
    }

    const userId = relationId((data as { user?: unknown }).user)
    if (!userId) throwApiError(req, 'errorUserRequired', 400)

    const scopeId = scopeIdOf(data as Record<string, unknown>)
    const achievement = await resolveAchievement({
      req,
      data: data as Record<string, unknown>,
    })

    data.achievement = achievement.id

    if (!system && ruleGroupHasProgressRequirements(achievement.completionRules as never)) {
      throwApiError(req, 'errorGrantedAutomatically', 400)
    }

    if (!system) {
      const eligible = await evaluateRules({
        payload: req.payload,
        req,
        rules: achievement.eligibilityRules as never,
        userId,
        scopeId,
      })
      if (!eligible) {
        throwApiError(req, 'errorEligibilityRulesNotMet', 400)
      }
    }

    if (system) {
      data.status = data.status ?? 'pending'
    } else {
      data.status = achievement.requiresReview === false ? 'approved' : 'pending'
    }
    return data
  }

  if (operation === 'update') {
    // Cannot reassign user or achievement on an existing request.
    if (originalDoc) {
      data.user = (originalDoc as { user?: unknown }).user
      data.achievement = (originalDoc as { achievement?: unknown }).achievement
    }
  }

  return data
}

/**
 * When a request becomes approved, grant the achievement (create or pending→approved).
 */
export const grantOnApprovedRequest: CollectionAfterChangeHook = async ({
  doc,
  operation,
  previousDoc,
  req,
}) => {
  if (req.context?.achievementGranting) return doc

  const status = (doc as { status?: string }).status
  if (status !== 'approved') return doc

  const previousStatus =
    operation === 'update' ? (previousDoc as { status?: string } | undefined)?.status : undefined
  if (previousStatus === 'approved') return doc

  const achievementId = relationId((doc as { achievement?: unknown }).achievement)
  const userId = relationId((doc as { user?: unknown }).user)
  if (!achievementId || !userId) {
    throwApiError(req, 'errorApprovedRequestIncomplete', 400)
  }

  const scopeId = scopeIdOf(doc as unknown as Record<string, unknown>)
  const note = (doc as { note?: string | null }).note

  req.context.achievementGranting = true
  try {
    await grantAchievement({
      req,
      userId,
      achievementId,
      scopeId,
      note,
    })
  } finally {
    req.context.achievementGranting = false
  }

  return doc
}
