import type { PaginatedDocs, PayloadRequest } from 'payload';
/**
 * Approve or reject a tier request. Ladder derivation runs in TierRequests afterChange.
 */
export declare function reviewTierRequest(args: {
    req: PayloadRequest;
    requestId: string;
    decision: 'approved' | 'rejected';
    note?: string;
}): Promise<Record<string, unknown>>;
export type FindTierRequestsForReviewArgs = {
    req: PayloadRequest;
    /**
     * Product/tenant scope to list. Pass `null` for unscoped rows only.
     * Omit to list across scopes (requires `canReview(user, null)`).
     */
    scopeId?: string | null;
    /** Defaults to pending only. */
    status?: 'pending' | 'rejected' | Array<'pending' | 'rejected'>;
    limit?: number;
    page?: number;
    depth?: number;
};
/**
 * Staff queue helper: list tier requests the current reviewer may act on.
 */
export declare function findTierRequestsForReview(args: FindTierRequestsForReviewArgs): Promise<PaginatedDocs>;
//# sourceMappingURL=reviewTierRequest.d.ts.map