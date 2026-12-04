/**
 * Ensure every locale file exports the same key set as English.
 * Run: bun scripts/verify-translation-keys.ts
 */
import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'
import { pathToFileURL } from 'url'

const dir = join(process.cwd(), 'src/translations/languages')
const files = readdirSync(dir).filter((f) => f.endsWith('.ts'))

const en = await import(pathToFileURL(join(dir, 'en.ts')).href)
const enKeys = Object.keys(en.enTranslations['plugin-achievements']).sort()

let failed = false
for (const file of files) {
  const mod = await import(pathToFileURL(join(dir, file)).href)
  const exportName = Object.keys(mod).find((k) => k.endsWith('Translations'))
  if (!exportName) {
    console.error(file, 'missing *Translations export')
    failed = true
    continue
  }
  const table = mod[exportName]['plugin-achievements']
  if (!table) {
    console.error(file, 'missing plugin-achievements')
    failed = true
    continue
  }
  const keys = Object.keys(table).sort()
  const missing = enKeys.filter((k) => !keys.includes(k))
  const extra = keys.filter((k) => !enKeys.includes(k))
  if (missing.length || extra.length) {
    failed = true
    console.error(file, { count: keys.length, missing, extra })
  } else {
    console.log('ok', file, keys.length)
  }

  // Placeholder check against English
  const enTable = en.enTranslations['plugin-achievements'] as Record<string, string>
  for (const key of enKeys) {
    const enPlaceholders = [...(enTable[key].match(/\{\{\w+\}\}/g) ?? [])].sort().join(',')
    const locPlaceholders = [...(String(table[key]).match(/\{\{\w+\}\}/g) ?? [])].sort().join(',')
    if (enPlaceholders !== locPlaceholders) {
      failed = true
      console.error(file, key, 'placeholder mismatch', { enPlaceholders, locPlaceholders })
    }
  }
}

// index.ts should list Form Builder locale codes
const indexSrc = readFileSync(join(process.cwd(), 'src/translations/index.ts'), 'utf8')
const expectedLocales = [
  'id',
  'ar',
  'az',
  'bg',
  'bn-BD',
  'bn-IN',
  'ca',
  'cs',
  'da',
  'de',
  'en',
  'es',
  'et',
  'fa',
  'fr',
  'he',
  'hr',
  'hu',
  'hy',
  'is',
  'it',
  'ja',
  'ko',
  'lt',
  'lv',
  'my',
  'nb',
  'nl',
  'pl',
  'pt',
  'ro',
  'rs',
  'rs-latin',
  'ru',
  'sk',
  'sl',
  'sv',
  'ta',
  'th',
  'tr',
  'uk',
  'vi',
  'zh',
  'zh-TW',
]
for (const loc of expectedLocales) {
  if (!indexSrc.includes(`'${loc}'`) && !indexSrc.includes(`"${loc}"`) && loc !== 'en' && loc !== 'es') {
    // en/es might be bare identifiers
  }
  const present =
    indexSrc.includes(`${JSON.stringify(loc)}:`) ||
    indexSrc.includes(`'${loc}':`) ||
    indexSrc.includes(`"${loc}":`) ||
    (loc === 'en' && indexSrc.includes('en:')) ||
    (loc === 'es' && indexSrc.includes('es:'))
  if (!present) {
    // soft check — index may not be wired yet
    console.warn('index may be missing locale', loc)
  }
}

if (failed) {
  console.error('FAILED')
  process.exit(1)
}
console.log('all locales match English key set')
