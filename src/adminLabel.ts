import type { DescriptionFunction, EntityDescriptionFunction, LabelFunction } from 'payload'

import { achievementsKey } from './translations/keys.js'

type HostTranslate = (key: string, vars?: Record<string, unknown>) => string

/**
 * Admin label via merged plugin translations: `t('plugin-achievements:…')`.
 * Matches Form Builder / PLUGIN-DEVELOPMENT (merge `translations`, resolve with `t`).
 */
export function tLabel(key: string): LabelFunction {
  return ({ t }) => (t as HostTranslate)(achievementsKey(key))
}

/** Field `admin.description` via plugin `t`. */
export function tDescription(key: string): DescriptionFunction {
  return ({ t }) => (t as HostTranslate)(achievementsKey(key))
}

/** Collection / global `admin.description` via plugin `t`. */
export function tEntityDescription(key: string): EntityDescriptionFunction {
  return ({ t }) => (t as HostTranslate)(achievementsKey(key))
}

/** Host `custom:…` keys when the host owns the string catalog. */
export function adminLabel(key: string): LabelFunction {
  return ({ t }) => (t as HostTranslate)(key)
}

/** Field `admin.description` via host `t`. */
export function adminDescription(key: string): DescriptionFunction {
  return ({ t }) => (t as HostTranslate)(key)
}

/** Collection / global `admin.description` via host `t`. */
export function adminEntityDescription(key: string): EntityDescriptionFunction {
  return ({ t }) => (t as HostTranslate)(key)
}
