import type { GenericTranslationsObject } from '@payloadcms/translations'

import { enTranslations } from './languages/en.js'
import { esTranslations } from './languages/es.js'

/** Locale → nested `plugin-achievements` table (Form Builder / PLUGIN-DEVELOPMENT shape). */
export const translations = {
  en: enTranslations,
  es: esTranslations,
} as const satisfies Record<string, GenericTranslationsObject>

export type PluginAchievementsTranslations = (typeof enTranslations)['plugin-achievements']
export type PluginAchievementsTranslationKeys = keyof PluginAchievementsTranslations

export { enTranslations, esTranslations }
