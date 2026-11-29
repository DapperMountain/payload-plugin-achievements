import type { PayloadRequest } from 'payload';
/**
 * Member (or trusted caller) opens a tier request when unlock rules pass and the
 * tier requires review. Idempotent while a pending request exists. Reopens the
 * latest rejected row instead of stacking duplicates.
 *
 * Unlock / requiresReview checks run in TierRequests `beforeValidate`.
 */
export declare function submitTierRequest(args: {
    req: PayloadRequest;
    userId: string;
    tierId: string;
    scopeId?: string | null;
    note?: string;
}): Promise<Record<string, unknown>>;
//# sourceMappingURL=submitTierRequest.d.ts.map