'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui';
import { icons } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { achievementsKey } from '../translations/keys.js';
import { usePluginT } from './usePluginT.js';
function toKebabCase(pascal) {
    return pascal
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
        .toLowerCase();
}
function toPascalCase(kebab) {
    return kebab
        .split('-')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
}
const ALL_ICONS = Object.keys(icons)
    .filter((key) => /^[A-Z]/.test(key))
    .map((pascal) => ({
    name: toKebabCase(pascal),
    Icon: icons[pascal],
}))
    .sort((a, b) => a.name.localeCompare(b.name));
const MAX_VISIBLE = 180;
const CELL = 36;
/**
 * Emoji-picker style Lucide field: searchable icon grid, stores kebab-case names.
 */
export function LucideIconField(props) {
    const { field, path: pathFromProps, readOnly } = props;
    const path = pathFromProps ?? field?.name ?? 'icon';
    const t = usePluginT();
    const { errorMessage, setValue, showError, value } = useField({
        path,
    });
    const selected = typeof value === 'string' && value.length > 0 ? value : undefined;
    const SelectedIcon = selected
        ? icons[toPascalCase(selected)]
        : undefined;
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const rootRef = useRef(null);
    const searchRef = useRef(null);
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = q
            ? ALL_ICONS.filter((entry) => entry.name.includes(q))
            : ALL_ICONS;
        return list.slice(0, MAX_VISIBLE);
    }, [query]);
    const totalMatches = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q)
            return ALL_ICONS.length;
        return ALL_ICONS.filter((entry) => entry.name.includes(q)).length;
    }, [query]);
    useEffect(() => {
        if (!open)
            return;
        const onPointerDown = (event) => {
            if (!rootRef.current?.contains(event.target)) {
                setOpen(false);
            }
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape')
                setOpen(false);
        };
        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        queueMicrotask(() => searchRef.current?.focus());
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);
    const pick = useCallback((name) => {
        setValue(name);
        setOpen(false);
        setQuery('');
    }, [setValue]);
    const clear = useCallback(() => {
        setValue(null);
        setQuery('');
    }, [setValue]);
    return (_jsxs("div", { className: "field-type", ref: rootRef, children: [_jsx(FieldLabel, { label: field?.label ?? t(achievementsKey('icon')), path: path, required: Boolean(field?.required) }), _jsxs("div", { style: { alignItems: 'center', display: 'flex', gap: '0.5rem', position: 'relative' }, children: [_jsxs("button", { "aria-expanded": open, "aria-haspopup": "dialog", disabled: Boolean(readOnly), onClick: () => setOpen((prev) => !prev), style: {
                            alignItems: 'center',
                            background: 'var(--theme-input-bg)',
                            border: '1px solid var(--theme-elevation-150)',
                            borderRadius: 'var(--style-radius-s, 4px)',
                            color: 'var(--theme-text)',
                            cursor: readOnly ? 'default' : 'pointer',
                            display: 'inline-flex',
                            gap: '0.5rem',
                            minHeight: 40,
                            minWidth: 160,
                            padding: '0 0.75rem',
                        }, type: "button", children: [_jsx("span", { "aria-hidden": true, style: {
                                    alignItems: 'center',
                                    display: 'inline-flex',
                                    height: 22,
                                    justifyContent: 'center',
                                    width: 22,
                                }, children: SelectedIcon ? (_jsx(SelectedIcon, { size: 18 })) : (_jsx("span", { style: { color: 'var(--theme-elevation-400)', fontSize: 12 }, children: "\u2014" })) }), _jsx("span", { style: { fontSize: 13, opacity: selected ? 1 : 0.55 }, children: selected ?? t(achievementsKey('chooseIcon')) })] }), selected && !readOnly ? (_jsx("button", { onClick: clear, style: {
                            background: 'transparent',
                            border: '1px solid var(--theme-elevation-150)',
                            borderRadius: 'var(--style-radius-s, 4px)',
                            color: 'var(--theme-elevation-600)',
                            cursor: 'pointer',
                            fontSize: 12,
                            height: 40,
                            padding: '0 0.65rem',
                        }, type: "button", children: t(achievementsKey('clear')) })) : null, open && !readOnly ? (_jsxs("div", { role: "dialog", style: {
                            background: 'var(--theme-elevation-0)',
                            border: '1px solid var(--theme-elevation-150)',
                            borderRadius: 'var(--style-radius-m, 6px)',
                            boxShadow: '0 8px 28px rgba(0,0,0,0.18)',
                            display: 'flex',
                            flexDirection: 'column',
                            left: 0,
                            maxWidth: 'min(360px, 100vw)',
                            padding: '0.65rem',
                            position: 'absolute',
                            top: 'calc(100% + 6px)',
                            width: 360,
                            zIndex: 40,
                        }, children: [_jsx("input", { "aria-label": t(achievementsKey('searchLucideIcons')), onChange: (event) => setQuery(event.target.value), placeholder: t(achievementsKey('searchIcons')), ref: searchRef, style: {
                                    background: 'var(--theme-input-bg)',
                                    border: '1px solid var(--theme-elevation-150)',
                                    borderRadius: 'var(--style-radius-s, 4px)',
                                    color: 'var(--theme-text)',
                                    fontSize: 13,
                                    marginBottom: '0.5rem',
                                    padding: '0.45rem 0.6rem',
                                    width: '100%',
                                }, type: "search", value: query }), _jsx("div", { style: {
                                    display: 'grid',
                                    gap: 4,
                                    gridTemplateColumns: `repeat(auto-fill, minmax(${CELL}px, 1fr))`,
                                    maxHeight: 260,
                                    overflowY: 'auto',
                                    paddingBottom: 4,
                                }, children: filtered.map(({ name, Icon }) => {
                                    const isActive = name === selected;
                                    return (_jsx("button", { onClick: () => pick(name), style: {
                                            alignItems: 'center',
                                            aspectRatio: '1',
                                            background: isActive
                                                ? 'var(--theme-success-100, var(--theme-elevation-100))'
                                                : 'transparent',
                                            border: isActive
                                                ? '1px solid var(--theme-success-500, var(--theme-elevation-400))'
                                                : '1px solid transparent',
                                            borderRadius: 6,
                                            color: 'var(--theme-text)',
                                            cursor: 'pointer',
                                            display: 'inline-flex',
                                            justifyContent: 'center',
                                            padding: 0,
                                        }, title: name, type: "button", children: _jsx(Icon, { size: 18 }) }, name));
                                }) }), _jsx("div", { style: {
                                    color: 'var(--theme-elevation-500)',
                                    fontSize: 11,
                                    marginTop: 6,
                                }, children: totalMatches === 0
                                    ? t(achievementsKey('noIconsMatch'))
                                    : totalMatches > MAX_VISIBLE
                                        ? t(achievementsKey('showingIcons'), { shown: MAX_VISIBLE, total: totalMatches })
                                        : t(achievementsKey('iconCount'), { count: totalMatches }) })] })) : null] }), _jsx(FieldDescription, { description: field?.admin?.description, path: path }), _jsx(FieldError, { message: errorMessage, path: path, showError: showError })] }));
}
