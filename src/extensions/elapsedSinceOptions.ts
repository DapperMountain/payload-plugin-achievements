import type { Option } from 'payload'

import { tLabel } from '../adminLabel.js'
import { getMetricAnchorEntries } from './metricAnchors.js'

const BUILTIN_ELAPSED_SINCE_OPTIONS: Option[] = [
  { label: tLabel('userCreatedAt'), value: 'user-created-at' },
  { label: tLabel('firstMatchingEventLog'), value: 'first-event' },
]

/**
 * Admin select options for elapsed `since`.
 * Built-in labels use `t('plugin-achievements:…')` via {@link tLabel}.
 * Host anchors pass through Payload {@link OptionLabel} (string, locale map, or `({ t }) => t(…)`).
 */
export function elapsedSinceSelectOptions(): Option[] {
  return [
    ...BUILTIN_ELAPSED_SINCE_OPTIONS,
    ...getMetricAnchorEntries().map(({ key, label }) => ({ label, value: key })),
  ]
}

export function isBuiltinElapsedSince(since: string): boolean {
  return since === 'user-created-at' || since === 'first-event'
}
