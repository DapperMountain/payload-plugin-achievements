import { APIError } from 'payload';
import { achievementsKey } from './keys.js';
import { enTranslations } from './languages/en.js';
const enTable = enTranslations['plugin-achievements'];
function interpolate(template, vars) {
    if (!vars)
        return template;
    return template.replace(/\{\{(\w+)\}\}/g, (_, name) => {
        const value = vars[name];
        return value == null ? '' : String(value);
    });
}
/**
 * Resolve a `plugin-achievements` string from `req.i18n.t`, falling back to English.
 */
export function reqT(req, key, vars) {
    const t = req?.i18n?.t;
    if (typeof t === 'function') {
        return t(achievementsKey(key), vars);
    }
    return interpolate(enTable[key] ?? key, vars);
}
/** Throw an `APIError` with a translated plugin message. */
export function throwApiError(req, key, status, vars) {
    throw new APIError(reqT(req, key, vars), status);
}
