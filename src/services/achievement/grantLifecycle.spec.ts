import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { APIError } from 'payload'

import { resetAchievementOptions, setAchievementOptions } from '../../options-store.js'
import { expireGrant, renewGrant, supersedeGrant } from './grantLifecycle.js'

beforeEach(() => {
  resetAchievementOptions()
  setAchievementOptions({})
})

afterEach(() => {
  resetAchievementOptions()
})

/**
 * Enough Local API surface for status updates + side-effect logging/progression no-ops.
 */
function mockReq(args: {
  grant: Record<string, unknown>
  definition: Record<string, unknown>
  onUpdate?: (data: Record<string, unknown>) => void
}) {
  const req = {
    context: {} as Record<string, unknown>,
    payload: {
      findByID: async ({ collection }: { collection: string }) => {
        if (collection === 'achievement-grants') return args.grant
        if (collection === 'achievement-definitions') return args.definition
        if (collection === 'achievement-event-types') {
          return { id: 'et-1', slug: 'achievement.renewed', requiresActor: false, requiresMetric: false }
        }
        return null
      },
      find: async ({ collection, where }: { collection: string; where?: unknown }) => {
        if (collection === 'achievement-event-types') {
          const slug =
            where &&
            typeof where === 'object' &&
            'slug' in (where as object) &&
            typeof (where as { slug?: { equals?: string } }).slug?.equals === 'string'
              ? (where as { slug: { equals: string } }).slug.equals
              : 'achievement.renewed'
          return {
            docs: [
              {
                id: `et-${slug}`,
                slug,
                requiresActor: false,
                requiresMetric: false,
                requiresSubject: false,
              },
            ],
          }
        }
        return { docs: [] }
      },
      create: async ({ data }: { data: Record<string, unknown> }) => ({ id: 'log-1', ...data }),
      update: async ({ data }: { data: Record<string, unknown> }) => {
        args.onUpdate?.(data)
        Object.assign(args.grant, data)
        return args.grant
      },
      delete: async () => ({}),
    },
  }
  return req as never
}

describe('grantLifecycle', () => {
  test('renew rejects once definitions', async () => {
    const req = mockReq({
      grant: { id: 'g1', user: 'u1', achievement: 'a1', status: 'expired' },
      definition: { id: 'a1', slug: 'habit', lifecycle: 'once' },
    })
    await expect(renewGrant({ req, grantId: 'g1' })).rejects.toBeInstanceOf(APIError)
  })

  test('renew sets active and renewedAt for ongoing', async () => {
    const updates: Record<string, unknown>[] = []
    const req = mockReq({
      grant: { id: 'g1', user: 'u1', achievement: 'a1', status: 'expired' },
      definition: { id: 'a1', slug: 'habit', lifecycle: 'ongoing' },
      onUpdate: (data) => updates.push(data),
    })

    const result = await renewGrant({ req, grantId: 'g1' })
    expect(result.status).toBe('active')
    expect(updates[0]?.status).toBe('active')
    expect(typeof updates[0]?.renewedAt).toBe('string')
    expect(updates[0]?.supersededBy).toBeNull()
  })

  test('expire is idempotent when already expired', async () => {
    const updates: Record<string, unknown>[] = []
    const req = mockReq({
      grant: { id: 'g1', user: 'u1', achievement: 'a1', status: 'expired' },
      definition: { id: 'a1', slug: 'habit', lifecycle: 'ongoing' },
      onUpdate: (data) => updates.push(data),
    })

    const result = await expireGrant({ req, grantId: 'g1' })
    expect(result.status).toBe('expired')
    expect(updates).toHaveLength(0)
  })

  test('supersede sets status and optional replacement', async () => {
    const updates: Record<string, unknown>[] = []
    const req = mockReq({
      grant: { id: 'g1', user: 'u1', achievement: 'a1', status: 'active' },
      definition: { id: 'a1', slug: 'habit', lifecycle: 'ongoing' },
      onUpdate: (data) => updates.push(data),
    })

    const result = await supersedeGrant({ req, grantId: 'g1', supersededBy: 'g2' })
    expect(result.status).toBe('superseded')
    expect(updates[0]).toEqual({ status: 'superseded', supersededBy: 'g2' })
  })
})
