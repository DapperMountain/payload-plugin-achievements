import type { GenericTranslationsObject } from '@payloadcms/translations'

import { arTranslations } from './languages/ar.js'
import { azTranslations } from './languages/az.js'
import { bgTranslations } from './languages/bg.js'
import { bnBdTranslations } from './languages/bnBd.js'
import { bnInTranslations } from './languages/bnIn.js'
import { caTranslations } from './languages/ca.js'
import { csTranslations } from './languages/cs.js'
import { daTranslations } from './languages/da.js'
import { deTranslations } from './languages/de.js'
import { enTranslations } from './languages/en.js'
import { esTranslations } from './languages/es.js'
import { etTranslations } from './languages/et.js'
import { faTranslations } from './languages/fa.js'
import { frTranslations } from './languages/fr.js'
import { heTranslations } from './languages/he.js'
import { hrTranslations } from './languages/hr.js'
import { huTranslations } from './languages/hu.js'
import { hyTranslations } from './languages/hy.js'
import { idTranslations } from './languages/id.js'
import { isTranslations } from './languages/is.js'
import { itTranslations } from './languages/it.js'
import { jaTranslations } from './languages/ja.js'
import { koTranslations } from './languages/ko.js'
import { ltTranslations } from './languages/lt.js'
import { lvTranslations } from './languages/lv.js'
import { myTranslations } from './languages/my.js'
import { nbTranslations } from './languages/nb.js'
import { nlTranslations } from './languages/nl.js'
import { plTranslations } from './languages/pl.js'
import { ptTranslations } from './languages/pt.js'
import { roTranslations } from './languages/ro.js'
import { rsTranslations } from './languages/rs.js'
import { rsLatinTranslations } from './languages/rsLatin.js'
import { ruTranslations } from './languages/ru.js'
import { skTranslations } from './languages/sk.js'
import { slTranslations } from './languages/sl.js'
import { svTranslations } from './languages/sv.js'
import { taTranslations } from './languages/ta.js'
import { thTranslations } from './languages/th.js'
import { trTranslations } from './languages/tr.js'
import { ukTranslations } from './languages/uk.js'
import { viTranslations } from './languages/vi.js'
import { zhTranslations } from './languages/zh.js'
import { zhTwTranslations } from './languages/zhTw.js'

/**
 * Locale → nested `plugin-achievements` table.
 * Matches Form Builder / `@payloadcms/translations` language coverage.
 * The plugin merges only host-enabled `supportedLanguages` at runtime.
 */
export const translations = {
  id: idTranslations,
  ar: arTranslations,
  az: azTranslations,
  bg: bgTranslations,
  'bn-BD': bnBdTranslations,
  'bn-IN': bnInTranslations,
  ca: caTranslations,
  cs: csTranslations,
  da: daTranslations,
  de: deTranslations,
  en: enTranslations,
  es: esTranslations,
  et: etTranslations,
  fa: faTranslations,
  fr: frTranslations,
  he: heTranslations,
  hr: hrTranslations,
  hu: huTranslations,
  hy: hyTranslations,
  is: isTranslations,
  it: itTranslations,
  ja: jaTranslations,
  ko: koTranslations,
  lt: ltTranslations,
  lv: lvTranslations,
  my: myTranslations,
  nb: nbTranslations,
  nl: nlTranslations,
  pl: plTranslations,
  pt: ptTranslations,
  ro: roTranslations,
  rs: rsTranslations,
  'rs-latin': rsLatinTranslations,
  ru: ruTranslations,
  sk: skTranslations,
  sl: slTranslations,
  sv: svTranslations,
  ta: taTranslations,
  th: thTranslations,
  tr: trTranslations,
  uk: ukTranslations,
  vi: viTranslations,
  zh: zhTranslations,
  'zh-TW': zhTwTranslations,
} as const satisfies Record<string, GenericTranslationsObject>

export type PluginAchievementsTranslations = (typeof enTranslations)['plugin-achievements']
export type PluginAchievementsTranslationKeys = keyof PluginAchievementsTranslations

export {
  arTranslations,
  azTranslations,
  bgTranslations,
  bnBdTranslations,
  bnInTranslations,
  caTranslations,
  csTranslations,
  daTranslations,
  deTranslations,
  enTranslations,
  esTranslations,
  etTranslations,
  faTranslations,
  frTranslations,
  heTranslations,
  hrTranslations,
  huTranslations,
  hyTranslations,
  idTranslations,
  isTranslations,
  itTranslations,
  jaTranslations,
  koTranslations,
  ltTranslations,
  lvTranslations,
  myTranslations,
  nbTranslations,
  nlTranslations,
  plTranslations,
  ptTranslations,
  roTranslations,
  rsTranslations,
  rsLatinTranslations,
  ruTranslations,
  skTranslations,
  slTranslations,
  svTranslations,
  taTranslations,
  thTranslations,
  trTranslations,
  ukTranslations,
  viTranslations,
  zhTranslations,
  zhTwTranslations,
}
