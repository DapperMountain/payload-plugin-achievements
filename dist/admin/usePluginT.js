'use client';
import { useTranslation } from '@payloadcms/ui';
/**
 * Admin `t` widened for plugin keys (`plugin-achievements:…`).
 * Host DefaultTranslationKeys don’t include plugin namespaces until merged at runtime.
 */
export function usePluginT() {
    const { t } = useTranslation();
    return t;
}
