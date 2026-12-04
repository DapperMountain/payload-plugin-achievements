'use client'

import type { TextFieldClientProps } from 'payload'
import {
  Button,
  FieldDescription,
  FieldError,
  FieldLabel,
  Popup,
  TextInput,
  useField,
} from '@payloadcms/ui'
import { icons } from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'

import { achievementsKey } from '../translations/keys.js'
import { usePluginT } from './usePluginT.js'

function toKebabCase(pascal: string): string {
  return pascal
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

function toPascalCase(kebab: string): string {
  return kebab
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

type IconEntry = {
  name: string
  Icon: (typeof icons)[keyof typeof icons]
}

const ALL_ICONS: IconEntry[] = Object.keys(icons)
  .filter((key) => /^[A-Z]/.test(key))
  .map((pascal) => ({
    name: toKebabCase(pascal),
    Icon: icons[pascal as keyof typeof icons],
  }))
  .sort((a, b) => a.name.localeCompare(b.name))

const MAX_VISIBLE = 180
const CELL = 36

const pickerPanelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  maxWidth: 'min(360px, 100vw)',
  padding: '0.15rem',
  width: 360,
}

const iconGridStyle: React.CSSProperties = {
  display: 'grid',
  gap: 4,
  gridTemplateColumns: `repeat(auto-fill, minmax(${CELL}px, 1fr))`,
  maxHeight: 260,
  overflowY: 'auto',
  paddingBottom: 4,
}

const footerStyle: React.CSSProperties = {
  color: 'var(--color-text-secondary)',
  fontSize: 11,
}

/**
 * Emoji-picker style Lucide field: searchable icon grid, stores kebab-case names.
 * Trigger/clear/search use Payload Button / TextInput / Popup; the grid stays custom.
 */
export function LucideIconField(props: TextFieldClientProps) {
  const { field, path: pathFromProps, readOnly } = props
  const path = pathFromProps ?? field?.name ?? 'icon'
  const t = usePluginT()

  const { errorMessage, setValue, showError, value } = useField<string | null | undefined>({
    path,
  })

  const selected = typeof value === 'string' && value.length > 0 ? value : undefined
  const SelectedIcon = selected
    ? icons[toPascalCase(selected) as keyof typeof icons]
    : undefined

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q
      ? ALL_ICONS.filter((entry) => entry.name.includes(q))
      : ALL_ICONS
    return list.slice(0, MAX_VISIBLE)
  }, [query])

  const totalMatches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ALL_ICONS.length
    return ALL_ICONS.filter((entry) => entry.name.includes(q)).length
  }, [query])

  useEffect(() => {
    if (!open) return
    queueMicrotask(() => searchRef.current?.focus())
  }, [open])

  const pick = useCallback(
    (name: string) => {
      setValue(name)
      setOpen(false)
      setQuery('')
    },
    [setValue],
  )

  const clear = useCallback(() => {
    setValue(null)
    setQuery('')
  }, [setValue])

  const triggerLabel = selected ?? t(achievementsKey('chooseIcon'))
  const triggerIcon = SelectedIcon ? <SelectedIcon size={18} /> : undefined

  return (
    <div className="field-type">
      <FieldLabel label={field?.label ?? t(achievementsKey('icon'))} path={path} required={Boolean(field?.required)} />

      <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {readOnly ? (
          <Button
            buttonStyle="secondary"
            disabled
            icon={triggerIcon}
            iconPosition="left"
            size="medium"
            type="button"
          >
            {triggerLabel}
          </Button>
        ) : (
          <Popup
            buttonType="custom"
            onToggleOpen={(active) => {
              setOpen(active)
              if (!active) setQuery('')
            }}
            popupAriaLabel={t(achievementsKey('searchLucideIcons'))}
            renderButton={(buttonProps) => (
              <Button
                aria-expanded={buttonProps['aria-expanded']}
                aria-haspopup={buttonProps['aria-haspopup']}
                buttonStyle="secondary"
                icon={triggerIcon}
                iconPosition="left"
                onClick={buttonProps.onClick}
                onKeyDown={buttonProps.onKeyDown}
                size="medium"
                type="button"
              >
                {triggerLabel}
              </Button>
            )}
            size="fit-content"
            theme="auto"
            verticalAlign="bottom"
          >
            <div style={pickerPanelStyle}>
              <TextInput
                htmlAttributes={{
                  'aria-label': t(achievementsKey('searchLucideIcons')),
                }}
                inputRef={searchRef as React.RefObject<HTMLInputElement>}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}
                path={`${path}__lucideSearch`}
                placeholder={t(achievementsKey('searchIcons'))}
                size="medium"
                value={query}
              />

              <div style={iconGridStyle}>
                {filtered.map(({ name, Icon }) => {
                  const isActive = name === selected
                  return (
                    <button
                      key={name}
                      onClick={() => pick(name)}
                      style={{
                        alignItems: 'center',
                        aspectRatio: '1',
                        background: isActive ? 'var(--color-bg-selected)' : 'transparent',
                        border: isActive
                          ? '1px solid var(--color-border-selected)'
                          : '1px solid transparent',
                        borderRadius: 'var(--radius-medium)',
                        color: 'var(--color-text)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        justifyContent: 'center',
                        padding: 0,
                      }}
                      title={name}
                      type="button"
                    >
                      <Icon size={18} />
                    </button>
                  )
                })}
              </div>

              <div style={footerStyle}>
                {totalMatches === 0
                  ? t(achievementsKey('noIconsMatch'))
                  : totalMatches > MAX_VISIBLE
                    ? t(achievementsKey('showingIcons'), { shown: MAX_VISIBLE, total: totalMatches })
                    : t(achievementsKey('iconCount'), { count: totalMatches })}
              </div>
            </div>
          </Popup>
        )}

        {selected && !readOnly ? (
          <Button buttonStyle="ghost" onClick={clear} size="medium" type="button">
            {t(achievementsKey('clear'))}
          </Button>
        ) : null}
      </div>

      <FieldDescription description={field?.admin?.description} path={path} />
      <FieldError message={errorMessage} path={path} showError={showError} />
    </div>
  )
}
