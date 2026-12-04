import type { DescriptionFunction, EntityDescriptionFunction, LabelFunction } from 'payload';
/**
 * Admin label via merged plugin translations: `t('plugin-achievements:…')`.
 * Matches Form Builder / PLUGIN-DEVELOPMENT (merge `translations`, resolve with `t`).
 */
export declare function tLabel(key: string): LabelFunction;
/** Field `admin.description` via plugin `t`. */
export declare function tDescription(key: string): DescriptionFunction;
/** Collection / global `admin.description` via plugin `t`. */
export declare function tEntityDescription(key: string): EntityDescriptionFunction;
/** Host `custom:…` keys when the host owns the string catalog. */
export declare function adminLabel(key: string): LabelFunction;
/** Field `admin.description` via host `t`. */
export declare function adminDescription(key: string): DescriptionFunction;
/** Collection / global `admin.description` via host `t`. */
export declare function adminEntityDescription(key: string): EntityDescriptionFunction;
//# sourceMappingURL=adminLabel.d.ts.map