import { APIError } from 'payload';
import { collectionOf } from '../../../collections/helpers.js';
import { CTX_SYSTEM_REQUEST } from '../../../services/achievement/contextFlags.js';
import { evaluateRules } from '../../../services/achievement/evaluateRules.js';
import { catalogRef } from '../../../services/achievement/logData.js';
import { recordLog, syncTierChangedLog } from '../../../services/achievement/recordEvent.js';
import { relationId } from '../../../services/achievement/relationId.js';
import { throwApiError } from '../../../translations/reqT.js';
function scopeIdOf(data) {
    return relationId(data?.scope);
}
const TIER_REQUEST_STATUS_EVENT = {
    pending: 'tier.request.submitted',
    approved: 'tier.request.approved',
    rejected: 'tier.request.rejected',
};
/**
 * System-created requests (reconcile / progression sync) may set user freely.
 * Member creates bind `req.user`, require unlock rules, and requireReview on the tier.
 */
export const prepareTierRequest = async ({ data, operation, req, originalDoc, }) => {
    if (!data)
        return data;
    if (operation === 'create') {
        const system = Boolean(req.context?.[CTX_SYSTEM_REQUEST]);
        if (!system) {
            const userId = req.user?.id;
            if (typeof userId !== 'string')
                throw new APIError('Unauthorized', 401);
            data.user = userId;
        }
        else {
            const bound = relationId(data.user);
            if (!bound)
                throwApiError(req, 'errorUserRequired', 400);
            data.user = bound;
        }
        const userId = relationId(data.user);
        if (!userId)
            throwApiError(req, 'errorUserRequired', 400);
        const tierId = relationId(data.tier);
        if (!tierId)
            throwApiError(req, 'errorTierRequired', 400);
        const tier = (await req.payload.findByID({
            collection: collectionOf('tiers'),
            id: tierId,
            depth: 0,
            overrideAccess: true,
            req,
        }));
        if (!tier)
            throwApiError(req, 'errorUnknownTier', 400, { id: tierId });
        if (tier.requiresReview !== true) {
            throwApiError(req, 'errorTierDoesNotRequireReview', 400);
        }
        data.tier = tierId;
        if (!system) {
            const scopeId = scopeIdOf(data);
            const unlocked = await evaluateRules({
                payload: req.payload,
                req,
                rules: tier.unlockRules,
                userId,
                scopeId,
            });
            if (!unlocked) {
                throwApiError(req, 'errorUnlockRulesNotMet', 400);
            }
            // Members cannot self-approve; only reviewers / system may set approved|rejected.
            data.status = 'pending';
        }
        else if (!data.status) {
            data.status = 'pending';
        }
        return data;
    }
    if (operation === 'update' && originalDoc) {
        data.user = originalDoc.user;
        data.tier = originalDoc.tier;
        const nextStatus = typeof data.status === 'string' ? data.status : undefined;
        const prevStatus = originalDoc.status;
        if (nextStatus === 'pending' && prevStatus && prevStatus !== 'pending') {
            const userId = relationId(originalDoc.user);
            const tierId = relationId(originalDoc.tier);
            if (userId && tierId) {
                const tier = (await req.payload.findByID({
                    collection: collectionOf('tiers'),
                    id: tierId,
                    depth: 0,
                    overrideAccess: true,
                    req,
                }));
                const scopeId = scopeIdOf({
                    scope: data.scope ?? originalDoc.scope,
                });
                const unlocked = await evaluateRules({
                    payload: req.payload,
                    req,
                    rules: (tier?.unlockRules ?? []),
                    userId,
                    scopeId,
                });
                if (!unlocked) {
                    throwApiError(req, 'errorUnlockRulesNotMet', 400);
                }
            }
        }
    }
    return data;
};
async function recordTierRequestStatusLog(args) {
    const eventType = TIER_REQUEST_STATUS_EVENT[args.status];
    if (!eventType)
        return;
    // Only log real transitions (and create-as-pending / create-as-approved).
    if (args.previousStatus === args.status)
        return;
    const userId = relationId(args.doc.user);
    const tierId = relationId(args.doc.tier);
    if (!userId || !tierId)
        return;
    const tier = (await args.req.payload.findByID({
        collection: collectionOf('tiers'),
        id: tierId,
        depth: 0,
        overrideAccess: true,
        req: args.req,
        select: { slug: true },
    }));
    const scopeId = scopeIdOf(args.doc);
    const requestId = typeof args.doc.id === 'string' ? args.doc.id : String(args.doc.id ?? '');
    await recordLog({
        payload: args.req.payload,
        req: args.req,
        userId,
        scopeId,
        type: eventType,
        actorId: typeof args.req.user?.id === 'string' ? args.req.user.id : undefined,
        data: {
            requestId,
            status: args.status,
            fromStatus: args.previousStatus,
            tier: catalogRef(tierId, tier?.slug),
        },
    });
}
export const afterTierRequestChange = async ({ doc, operation, previousDoc, req, }) => {
    const userId = relationId(doc.user);
    if (!userId)
        return doc;
    const scopeId = scopeIdOf(doc);
    const status = typeof doc.status === 'string' ? doc.status : '';
    const previousStatus = operation === 'update' && previousDoc && typeof previousDoc.status === 'string'
        ? previousDoc.status
        : null;
    await recordTierRequestStatusLog({
        req: req,
        doc: doc,
        previousStatus,
        status,
    });
    // Any status transition (or create as pending/rejected/approved) can change the
    // live ladder — including demotions when approved → pending/rejected. Sync is
    // idempotent when the latest audit already matches resolveCurrentTier.
    await syncTierChangedLog({
        payload: req.payload,
        req: req,
        userId,
        scopeId,
    });
    return doc;
};
