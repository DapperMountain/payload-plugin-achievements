/** Namespace prefix for Admin `t()` keys. */
export const PLUGIN_ACHIEVEMENTS_I18N = 'plugin-achievements' as const

export function achievementsKey(key: string): `${typeof PLUGIN_ACHIEVEMENTS_I18N}:${string}` {
  return `${PLUGIN_ACHIEVEMENTS_I18N}:${key}`
}
