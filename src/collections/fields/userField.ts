import type { Field } from 'payload'

import { tLabel } from '../../adminLabel.js'
import { getAchievementOptions } from '../../options-store.js'

/** Relationship to the users collection. */
export function userField(): Field {
  const users = getAchievementOptions().usersCollectionSlug ?? 'users'

  return {
    name: 'user',
    type: 'relationship',
    relationTo: users,
    required: true,
    index: true,
    label: tLabel('user'),
  } as Field
}
