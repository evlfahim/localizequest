/**
 * Localization pack loader.
 * Pure TypeScript, no DOM. JSON packs live alongside this file.
 */
import type { LanguageCode } from '../state.ts';
import en from './en.json';
import es from './es.json';
import fr from './fr.json';
import ja from './ja.json';
import zh from './zh.json';

export type Pack = Record<string, string>;

export const PACKS: Record<LanguageCode, Pack> = { en, es, fr, ja, zh };

export const SUPPORTED_LANGUAGES: LanguageCode[] = ['en', 'es', 'fr', 'ja', 'zh'];
export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export function isSupportedLanguage(code: string): code is LanguageCode {
  return code in PACKS;
}

export function loadPack(lang: LanguageCode): Pack {
  return PACKS[lang] ?? PACKS[DEFAULT_LANGUAGE];
}

/** Translate a key, falling back to English, then to the key itself. */
export function t(lang: LanguageCode, key: string, vars: Record<string, string | number> = {}): string {
  const pack = loadPack(lang);
  const fallback = loadPack(DEFAULT_LANGUAGE);
  let str = pack[key] ?? fallback[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

/** Missing keys in a pack (relative to English) — useful for validation. */
export function missingKeys(lang: LanguageCode): string[] {
  const enKeys = Object.keys(PACKS[DEFAULT_LANGUAGE]);
  const pack = loadPack(lang);
  return enKeys.filter((k) => !(k in pack));
}
