import type { PayloadRequest } from 'payload';
import type { GrantStatus } from '../../types.js';
type GrantDoc = {
    id: string;
    status?: GrantStatus | null;
    user?: unknown;
    achievement?: unknown;
    scope?: unknown;
    supersededBy?: unknown;
};
/** Set an ongoing grant back to active and stamp `renewedAt`. */
export declare function renewGrant(args: {
    req: PayloadRequest;
    grantId: string;
}): Promise<GrantDoc>;
/** Mark an ongoing grant expired (row kept). */
export declare function expireGrant(args: {
    req: PayloadRequest;
    grantId: string;
}): Promise<GrantDoc>;
/**
 * Mark an ongoing grant superseded.
 * Pass `supersededBy` when another grant replaces this standing.
 */
export declare function supersedeGrant(args: {
    req: PayloadRequest;
    grantId: string;
    supersededBy?: string | null;
}): Promise<GrantDoc>;
export {};
//# sourceMappingURL=grantLifecycle.d.ts.map