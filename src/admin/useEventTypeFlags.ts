'use client'

import { useConfig, useFormFields } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'
import { useEffect, useMemo, useState } from 'react'

export type EventTypeFlags = {
  requiresActor: boolean
  requiresMetric: boolean
  requiresSubject: boolean
  subjectRelationTo: string[]
}

function relationId(value: unknown): string | null {
  if (typeof value === 'string' && value) return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'string' && id) return id
    if (typeof id === 'number' && Number.isFinite(id)) return String(id)
  }
  return null
}

function readSubjectRelationTo(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
}

function flagsFromValue(typeValue: unknown): EventTypeFlags | null {
  if (!typeValue || typeof typeValue !== 'object') return null
  if (
    !(
      'requiresActor' in typeValue ||
      'requiresMetric' in typeValue ||
      'requiresSubject' in typeValue ||
      'subjectRelationTo' in typeValue ||
      'slug' in typeValue
    )
  ) {
    return null
  }
  const row = typeValue as {
    requiresActor?: boolean
    requiresMetric?: boolean
    requiresSubject?: boolean
    subjectRelationTo?: unknown
    slug?: string
  }
  return {
    requiresActor: Boolean(row.requiresActor),
    requiresMetric: Boolean(row.requiresMetric) || row.slug === 'metric.delta',
    requiresSubject: Boolean(row.requiresSubject),
    subjectRelationTo: readSubjectRelationTo(row.subjectRelationTo),
  }
}

const empty: EventTypeFlags = {
  requiresActor: false,
  requiresMetric: false,
  requiresSubject: false,
  subjectRelationTo: [],
}

/** Resolve event-type flags for the selected `type` field (fetch when only an id is present). */
export function useEventTypeFlags(eventTypesSlug: string): EventTypeFlags {
  const { config } = useConfig()
  const typeValue = useFormFields(([fields]) => fields.type?.value)
  const typeId = useMemo(() => relationId(typeValue), [typeValue])
  const known = flagsFromValue(typeValue)
  const [flags, setFlags] = useState<EventTypeFlags>(known ?? empty)

  useEffect(() => {
    if (known) {
      setFlags(known)
      return
    }

    if (!typeId || !eventTypesSlug) {
      setFlags(empty)
      return
    }

    const controller = new AbortController()
    const query =
      `?depth=0&select[requiresActor]=true&select[requiresMetric]=true` +
      `&select[requiresSubject]=true&select[subjectRelationTo]=true&select[slug]=true`
    const url = formatAdminURL({
      apiRoute: config.routes?.api ?? '/api',
      path: `/${eventTypesSlug}/${typeId}${query}`,
      serverURL: config.serverURL,
    })

    void fetch(url, { credentials: 'include', signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          setFlags(empty)
          return
        }
        const doc = await res.json()
        setFlags(flagsFromValue(doc) ?? empty)
      })
      .catch((err: unknown) => {
        if (err && typeof err === 'object' && 'name' in err && err.name === 'AbortError') return
        setFlags(empty)
      })

    return () => controller.abort()
  }, [known, typeId, eventTypesSlug, config.routes?.api, config.serverURL])

  return flags
}
