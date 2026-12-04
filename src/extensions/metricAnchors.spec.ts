import { describe, expect, test } from 'bun:test'

import { setAchievementOptions } from '../options-store.js'
import { resolveOptions } from '../defaults.js'
import { elapsedSinceSelectOptions } from './elapsedSinceOptions.js'

describe('elapsedSinceSelectOptions', () => {
  test('passes through Payload Admin labels for host anchors', () => {
    setAchievementOptions(
      resolveOptions({
        extensions: {
          metricAnchors: {
            'enrollment-started': {
              label: {
                en: 'Product membership granted',
                es: 'Membresía del producto otorgada',
              },
              resolve: async () => null,
            },
            'first-purchase': async () => null,
          },
        },
      }),
    )

    const options = elapsedSinceSelectOptions()
    const userCreated = options.find((o) => o.value === 'user-created-at')
    expect(userCreated).toBeDefined()
    expect(typeof userCreated?.label).toBe('function')
    expect(
      (userCreated!.label as (args: { t: (key: string) => string }) => string)({
        t: (key) => key,
      }),
    ).toBe('plugin-achievements:userCreatedAt')

    expect(options).toContainEqual({
      label: {
        en: 'Product membership granted',
        es: 'Membresía del producto otorgada',
      },
      value: 'enrollment-started',
    })
    // Bare resolver: key until the host supplies a label.
    expect(options).toContainEqual({
      label: 'first-purchase',
      value: 'first-purchase',
    })
  })
})
