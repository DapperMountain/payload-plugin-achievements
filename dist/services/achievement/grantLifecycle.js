import { APIError } from 'payload';
import { collectionOf } from '../../collections/helpers.js';
import { CTX_SKIP_GRANT_SIDE_EFFECTS } from './contextFlags.js';
import { runAfterGrantExpired, runAfterGrantRenewed, runAfterGrantSuperseded, } from './grantSideEffects.js';
import { relationId } from './relationId.js';
async function loadGrant(req, grantId) {
    const doc = (await req.payload.findByID({
        collection: collectionOf('grants'),
        id: grantId,
        depth: 0,
        overrideAccess: true,
        req,
    }));
    if (!doc)
        throw new APIError('Grant not found.', 404);
    return doc;
}
async function loadDefinition(req, achievementId) {
    const doc = (await req.payload.findByID({
        collection: collectionOf('achievements'),
        id: achievementId,
        depth: 0,
        overrideAccess: true,
        req,
        select: { slug: true, lifecycle: true },
    }));
    if (!doc)
        throw new APIError('Achievement definition not found.', 404);
    return doc;
}
function assertOngoing(lifecycle) {
    if ((lifecycle ?? 'once') !== 'ongoing') {
        throw new APIError('Only ongoing achievements support renew, expire, and supersede.', 400);
    }
}
async function updateGrantStatus(args) {
    args.req.context[CTX_SKIP_GRANT_SIDE_EFFECTS] = true;
    try {
        return (await args.req.payload.update({
            collection: collectionOf('grants'),
            id: args.grantId,
            data: args.data,
            depth: 0,
            overrideAccess: true,
            req: args.req,
        }));
    }
    finally {
        delete args.req.context[CTX_SKIP_GRANT_SIDE_EFFECTS];
    }
}
/** Set an ongoing grant back to active and stamp `renewedAt`. */
export async function renewGrant(args) {
    const grant = await loadGrant(args.req, args.grantId);
    const achievementId = relationId(grant.achievement);
    if (!achievementId)
        throw new APIError('Grant is missing an achievement.', 400);
    const definition = await loadDefinition(args.req, achievementId);
    assertOngoing(definition.lifecycle);
    const updated = await updateGrantStatus({
        req: args.req,
        grantId: args.grantId,
        data: {
            status: 'active',
            renewedAt: new Date().toISOString(),
            supersededBy: null,
        },
    });
    const userId = relationId(updated.user);
    if (userId) {
        await runAfterGrantRenewed({
            req: args.req,
            userId,
            achievementId,
            scopeId: relationId(updated.scope),
            achievementSlug: definition.slug,
        });
    }
    return updated;
}
/** Mark an ongoing grant expired (row kept). */
export async function expireGrant(args) {
    const grant = await loadGrant(args.req, args.grantId);
    const achievementId = relationId(grant.achievement);
    if (!achievementId)
        throw new APIError('Grant is missing an achievement.', 400);
    const definition = await loadDefinition(args.req, achievementId);
    assertOngoing(definition.lifecycle);
    if ((grant.status ?? 'active') === 'expired')
        return grant;
    const updated = await updateGrantStatus({
        req: args.req,
        grantId: args.grantId,
        data: { status: 'expired' },
    });
    const userId = relationId(updated.user);
    if (userId) {
        await runAfterGrantExpired({
            req: args.req,
            userId,
            achievementId,
            scopeId: relationId(updated.scope),
            achievementSlug: definition.slug,
        });
    }
    return updated;
}
/**
 * Mark an ongoing grant superseded.
 * Pass `supersededBy` when another grant replaces this standing.
 */
export async function supersedeGrant(args) {
    const grant = await loadGrant(args.req, args.grantId);
    const achievementId = relationId(grant.achievement);
    if (!achievementId)
        throw new APIError('Grant is missing an achievement.', 400);
    const definition = await loadDefinition(args.req, achievementId);
    assertOngoing(definition.lifecycle);
    const updated = await updateGrantStatus({
        req: args.req,
        grantId: args.grantId,
        data: {
            status: 'superseded',
            ...(args.supersededBy !== undefined ? { supersededBy: args.supersededBy } : {}),
        },
    });
    const userId = relationId(updated.user);
    if (userId) {
        await runAfterGrantSuperseded({
            req: args.req,
            userId,
            achievementId,
            scopeId: relationId(updated.scope),
            achievementSlug: definition.slug,
            supersededByGrantId: args.supersededBy ?? relationId(updated.supersededBy),
        });
    }
    return updated;
}
