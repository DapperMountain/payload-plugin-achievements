/** Minimal req shape — `i18n.t` is cast because plugin keys are not in DefaultTranslationKeys. */
type ReqWithI18n = {
    i18n?: {
        t?: unknown;
    };
};
/**
 * Resolve a `plugin-achievements` string from `req.i18n.t`, falling back to English.
 */
export declare function reqT(req: ReqWithI18n | null | undefined, key: string, vars?: Record<string, unknown>): string;
/** Throw an `APIError` with a translated plugin message. */
export declare function throwApiError(req: ReqWithI18n | null | undefined, key: string, status: number, vars?: Record<string, unknown>): never;
export {};
//# sourceMappingURL=reqT.d.ts.map