'use client'

import { Button, toast, useConfig } from '@payloadcms/ui'
import React, { useCallback, useState } from 'react'

import { achievementsKey } from '../translations/keys.js'
import { usePluginT } from './usePluginT.js'

type ReconcileProgressionButtonProps = {
  /** Absolute API path including `/api` prefix, e.g. `/api/achievements/reconcile`. */
  reconcilePath: string
}

/**
 * Grants list control — runs progression reconcile for all users with grants.
 */
export function ReconcileProgressionButton(props: ReconcileProgressionButtonProps) {
  const { reconcilePath } = props
  const { config } = useConfig()
  const t = usePluginT()
  const [busy, setBusy] = useState(false)

  const onClick = useCallback(async () => {
    if (busy) return
    setBusy(true)
    try {
      const serverURL = config.serverURL?.replace(/\/$/, '') ?? ''
      const url = `${serverURL}${reconcilePath.startsWith('/') ? reconcilePath : `/${reconcilePath}`}`
      const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      const json = (await res.json().catch(() => null)) as
        | {
            ok?: boolean
            usersScanned?: number
            compositesGranted?: number
            grantedLogsBackfilled?: number
            achievementRequestsEnsured?: number
            tierRequestsEnsured?: number
            errors?: { message?: string }[]
          }
        | null

      if (!res.ok) {
        const message = json?.errors?.[0]?.message ?? t(achievementsKey('requestFailedStatus'), { status: res.status })
        toast.error(message)
        return
      }

      toast.success(
        t(achievementsKey('repairComplete'), {
          users: json?.usersScanned ?? 0,
          grants: json?.compositesGranted ?? 0,
          logs: json?.grantedLogsBackfilled ?? 0,
          requests: json?.achievementRequestsEnsured ?? 0,
          tierRequests: json?.tierRequestsEnsured ?? 0,
        }),
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t(achievementsKey('repairFailed')))
    } finally {
      setBusy(false)
    }
  }, [busy, config.serverURL, reconcilePath, t])

  return (
    <div style={{ marginBottom: '1rem' }}>
      <Button buttonStyle="secondary" disabled={busy} onClick={() => void onClick()}>
        {t(achievementsKey(busy ? 'repairing' : 'repairProgression'))}
      </Button>
    </div>
  )
}
