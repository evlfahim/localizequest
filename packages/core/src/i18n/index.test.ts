import { describe, it, expect } from 'vitest';
import { t, loadPack, missingKeys, isSupportedLanguage, SUPPORTED_LANGUAGES } from './index.ts';

describe('i18n loader', () => {
  it('loads all supported packs', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(Object.keys(loadPack(lang)).length).toBeGreaterThan(0);
    }
  });

  it('has no missing keys in any pack', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(missingKeys(lang)).toEqual([]);
    }
  });

  it('translates with variable interpolation', () => {
    expect(t('en', 'ui.floor', { n: 3 })).toBe('Floor 3');
    expect(t('ja', 'ui.floor', { n: 3 })).toBe('フロア 3');
  });

  it('falls back to English for unknown keys', () => {
    expect(t('es', 'ui.title')).toBe('LocalizeQuest');
    expect(t('es', 'nonexistent.key')).toBe('nonexistent.key');
  });

  it('validates language codes', () => {
    expect(isSupportedLanguage('fr')).toBe(true);
    expect(isSupportedLanguage('xx')).toBe(false);
  });
});
