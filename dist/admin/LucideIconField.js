'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button, FieldDescription, FieldError, FieldLabel, Popup, TextInput, useField, } from '@payloadcms/ui';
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
const pickerPanelStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    maxWidth: 'min(360px, 100vw)',
    padding: '0.15rem',
    width: 360,
};
const iconGridStyle = {
    display: 'grid',
    gap: 4,
    gridTemplateColumns: `repeat(auto-fill, minmax(${CELL}px, 1fr))`,
    maxHeight: 260,
    overflowY: 'auto',
    paddingBottom: 4,
};
const footerStyle = {
    color: 'var(--color-text-secondary)',
    fontSize: 11,
};
/**
 * Emoji-picker style Lucide field: searchable icon grid, stores kebab-case names.
 * Trigger/clear/search use Payload Button / TextInput / Popup; the grid stays custom.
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
        queueMicrotask(() => searchRef.current?.focus());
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
    const triggerLabel = selected ?? t(achievementsKey('chooseIcon'));
    const triggerIcon = SelectedIcon ? _jsx(SelectedIcon, { size: 18 }) : undefined;
    return (_jsxs("div", { className: "field-type", children: [_jsx(FieldLabel, { label: field?.label ?? t(achievementsKey('icon')), path: path, required: Boolean(field?.required) }), _jsxs("div", { style: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }, children: [readOnly ? (_jsx(Button, { buttonStyle: "secondary", disabled: true, icon: triggerIcon, iconPosition: "left", size: "medium", type: "button", children: triggerLabel })) : (_jsx(Popup, { buttonType: "custom", onToggleOpen: (active) => {
                            setOpen(active);
                            if (!active)
                                setQuery('');
                        }, popupAriaLabel: t(achievementsKey('searchLucideIcons')), renderButton: (buttonProps) => (_jsx(Button, { "aria-expanded": buttonProps['aria-expanded'], "aria-haspopup": buttonProps['aria-haspopup'], buttonStyle: "secondary", icon: triggerIcon, iconPosition: "left", onClick: buttonProps.onClick, onKeyDown: buttonProps.onKeyDown, size: "medium", type: "button", children: triggerLabel })), size: "fit-content", theme: "auto", verticalAlign: "bottom", children: _jsxs("div", { style: pickerPanelStyle, children: [_jsx(TextInput, { htmlAttributes: {
                                        'aria-label': t(achievementsKey('searchLucideIcons')),
                                    }, inputRef: searchRef, onChange: (event) => setQuery(event.target.value), path: `${path}__lucideSearch`, placeholder: t(achievementsKey('searchIcons')), size: "medium", value: query }), _jsx("div", { style: iconGridStyle, children: filtered.map(({ name, Icon }) => {
                                        const isActive = name === selected;
                                        return (_jsx("button", { onClick: () => pick(name), style: {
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
                                            }, title: name, type: "button", children: _jsx(Icon, { size: 18 }) }, name));
                                    }) }), _jsx("div", { style: footerStyle, children: totalMatches === 0
                                        ? t(achievementsKey('noIconsMatch'))
                                        : totalMatches > MAX_VISIBLE
                                            ? t(achievementsKey('showingIcons'), { shown: MAX_VISIBLE, total: totalMatches })
                                            : t(achievementsKey('iconCount'), { count: totalMatches }) })] }) })), selected && !readOnly ? (_jsx(Button, { buttonStyle: "ghost", onClick: clear, size: "medium", type: "button", children: t(achievementsKey('clear')) })) : null] }), _jsx(FieldDescription, { description: field?.admin?.description, path: path }), _jsx(FieldError, { message: errorMessage, path: path, showError: showError })] }));
}
