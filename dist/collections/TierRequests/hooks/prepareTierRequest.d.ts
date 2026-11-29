import type { CollectionAfterChangeHook, CollectionBeforeValidateHook } from 'payload';
/**
 * System-created requests (reconcile / progression sync) may set user freely.
 * Member creates bind `req.user`, require unlock rules, and requireReview on the tier.
 */
export declare const prepareTierRequest: CollectionBeforeValidateHook;
export declare const afterTierRequestChange: CollectionAfterChangeHook;
//# sourceMappingURL=prepareTierRequest.d.ts.map