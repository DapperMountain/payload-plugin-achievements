import { achievementsKey } from './translations/keys.js';
/**
 * Admin label via merged plugin translations: `t('plugin-achievements:…')`.
 * Matches Form Builder / PLUGIN-DEVELOPMENT (merge `translations`, resolve with `t`).
 */
export function tLabel(key) {
    return ({ t }) => t(achievementsKey(key));
}
/** Field `admin.description` via plugin `t`. */
export function tDescription(key) {
    return ({ t }) => t(achievementsKey(key));
}
/** Collection / global `admin.description` via plugin `t`. */
export function tEntityDescription(key) {
    return ({ t }) => t(achievementsKey(key));
}
/** Host `custom:…` keys when the host owns the string catalog. */
export function adminLabel(key) {
    return ({ t }) => t(key);
}
/** Field `admin.description` via host `t`. */
export function adminDescription(key) {
    return ({ t }) => t(key);
}
/** Collection / global `admin.description` via host `t`. */
export function adminEntityDescription(key) {
    return ({ t }) => t(key);
}
