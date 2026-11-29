import type { CollectionConfig } from 'payload';
import type { AchievementCollectionOverride } from '../types.js';
/**
 * Layer host overrides on a plugin collection:
 * - `access` / `admin` / `labels`: shallow merge (host wins per key)
 * - `hooks`: append host hook arrays after the plugin’s (plugin runs first)
 * - `fields`: replace — function receives `{ defaultFields }` (Form Builder–style)
 */
export declare function applyCollectionOverrides(collection: CollectionConfig, override?: AchievementCollectionOverride): CollectionConfig;
//# sourceMappingURL=applyOverrides.d.ts.map