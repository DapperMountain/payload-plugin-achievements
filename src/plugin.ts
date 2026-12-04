import type { GenericTranslationsObject } from '@payloadcms/translations'
import type { Config, Plugin } from 'payload'
import { deepMergeSimple } from 'payload/shared'

import { buildAchievementCollections } from './collections/index.js'
import { usersAchievementsGroup } from './collections/fields/usersAchievementsGroup.js'
import { buildAchievementEndpoints } from './endpoints/index.js'
import { resolveSubjectCollectionsFromConfig } from './defaults.js'
import { getAchievementOptions, setAchievementOptions } from './options-store.js'
import { translations } from './translations/index.js'
import type { AchievementPluginOptions } from './types.js'

/**
 * Payload achievements plugin — merges collections (hooks own request/grant flow)
 * and an optional current-user grants endpoint.
 */
export const achievementPlugin =
  (options: AchievementPluginOptions = {}): Plugin =>
  (config: Config): Config => {
    // Resolve `'all'` against the host Config before storing — polymorphic
    // `relationTo` is schema-time. Explicit slug lists pass through unchanged.
    setAchievementOptions({
      ...options,
      subjects: options.subjects
        ? { collections: resolveSubjectCollectionsFromConfig(options, config) }
        : options.subjects,
    })
    const resolved = getAchievementOptions()

    if (!resolved.enabled) return config

    const achievementCollections = buildAchievementCollections()
    const usersSlug = resolved.usersCollectionSlug

    const collections = (config.collections ?? []).map((collection) => {
      if (collection.slug !== usersSlug || resolved.users?.includeJoins === false) {
        return collection
      }

      return {
        ...collection,
        fields: [...(collection.fields ?? []), usersAchievementsGroup(resolved)],
      }
    })

    const incomingOnInit = config.onInit

    /**
     * Merge plugin translations — only for languages the host has enabled.
     * Plugins run before sanitize; when `supportedLanguages` is unset, Payload
     * defaults to `{ en }`, so mirror that here (Form Builder pattern).
     */
    const supportedLanguageKeys = config.i18n?.supportedLanguages
      ? Object.keys(config.i18n.supportedLanguages)
      : ['en']

    const flattenedTranslations: Record<string, GenericTranslationsObject> = {}
    for (const lang of supportedLanguageKeys) {
      flattenedTranslations[lang] =
        (translations[lang as keyof typeof translations] as GenericTranslationsObject | undefined) ??
        (translations.en as GenericTranslationsObject)
    }

    return {
      ...config,
      collections: [...collections, ...achievementCollections],
      endpoints: [...(config.endpoints ?? []), ...buildAchievementEndpoints(resolved)],
      i18n: {
        ...config.i18n,
        translations: deepMergeSimple(flattenedTranslations, config.i18n?.translations ?? {}),
      },
      onInit: async (payload) => {
        if (incomingOnInit) await incomingOnInit(payload)
        if (resolved.seedSystemCatalog) {
          const { seedAchievementCatalog } = await import('./seed/index.js')
          await seedAchievementCatalog(payload)
        }
      },
    }
  }
