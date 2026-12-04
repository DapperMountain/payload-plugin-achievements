import { tLabel } from '../../adminLabel.js';
import { getAchievementOptions } from '../../options-store.js';
/**
 * Optional relationship to the host scope collection.
 * Returns `null` when `options.scope.collection` is unset — callers should omit it.
 */
export function scopeField() {
    const options = getAchievementOptions();
    const relationTo = options.scope?.collection;
    if (!relationTo)
        return null;
    const name = options.scope?.relationField ?? 'scope';
    return {
        name,
        type: 'relationship',
        relationTo,
        required: false,
        index: true,
        label: tLabel('scope'),
        admin: {
            description: tLabel('optionalTenantOrWorkspaceThisBelongsTo'),
        },
    };
}
