import { APIError } from 'payload'

import { achievementsKey } from './keys.js'
import { enTranslations } from './languages/en.js'

type HostTranslate = (key: string, vars?: Record<string, unknown>) => string

/** Minimal req shape — `i18n.t` is cast because plugin keys are not in DefaultTranslationKeys. */
type ReqWithI18n = {
  i18n?: { t?: unknown }
}

const enTable = enTranslations['plugin-achievements'] as Record<string, string>

function interpolate(template: string, vars?: Record<string, unknown>): string {
  if (!vars) return template
  return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    const value = vars[name]
    return value == null ? '' : String(value)
  })
}

/**
 * Resolve a `plugin-achievements` string from `req.i18n.t`, falling back to English.
 */
export function reqT(req: ReqWithI18n | null | undefined, key: string, vars?: Record<string, unknown>): string {
  const t = req?.i18n?.t as HostTranslate | undefined
  if (typeof t === 'function') {
    return t(achievementsKey(key), vars)
  }
  return interpolate(enTable[key] ?? key, vars)
}

/** Throw an `APIError` with a translated plugin message. */
export function throwApiError(
  req: ReqWithI18n | null | undefined,
  key: string,
  status: number,
  vars?: Record<string, unknown>,
): never {
  throw new APIError(reqT(req, key, vars), status)
}
