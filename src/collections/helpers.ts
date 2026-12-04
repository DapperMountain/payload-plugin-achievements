import type { CollectionConfig, Field } from 'payload'

import type { AchievementCollectionKey } from '../types.js'
import { getAchievementOptions } from '../options-store.js'

/** Resolved slug for a logical achievement collection. */
export function slugOf(key: AchievementCollectionKey): string {
  return getAchievementOptions().collectionSlugs[key]
}

/**
 * Local API / relationship target. Host `generate:types` owns the real CollectionSlug union;
 * plugins cast loosely at the boundary.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- host owns CollectionSlug
export function collectionOf(key: AchievementCollectionKey): any {
  return slugOf(key)
}

/** Drop nullish optional fields (e.g. scope when unset). */
export function optionalFields(...fields: Array<Field | null | undefined>): Field[] {
  return fields.filter((field): field is Field => field != null)
}

/** Admin defaultColumns — strips `scope` when the host did not configure a scope collection. */
export function columnsWithOptionalScope(columns: string[]): string[] {
  if (getAchievementOptions().scope?.collection) return columns
  return columns.filter((column) => column !== 'scope')
}

/** Shared admin bits (sidebar group + caller overrides). */
export function collectionAdmin(
  admin: NonNullable<CollectionConfig['admin']>,
): NonNullable<CollectionConfig['admin']> {
  const group = getAchievementOptions().adminGroup
  return {
    ...admin,
    // Payload resolves label functions at runtime; its `group` type only lists string | Record.
    ...(group === false ? {} : { group: group as NonNullable<CollectionConfig['admin']>['group'] }),
  }
}
