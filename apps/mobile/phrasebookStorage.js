import AsyncStorage from '@react-native-async-storage/async-storage';
import { DOWNLOADABLE_PACKS } from './phrasebookPacks';

function isCorruptedDummy(pack) {
  if (!pack || typeof pack !== 'object') return true;
  const sample = Object.values(pack)[0];
  return typeof sample === 'string' && (sample.includes('Travel phrase') || sample.startsWith('['));
}

// The 14 built-in base languages bundled with Bubble
export const BUILTIN_LANGUAGE_CODES = [
  'en', 'ja', 'es', 'fr', 'de', 'it', 'hi', 'zh', 'cmn', 'ko', 'pt', 'ar', 'ru', 'th', 'vi'
];

export function isBuiltinLanguage(langCode) {
  if (!langCode) return false;
  const base = (langCode === 'cmn' ? 'zh' : langCode).split('-')[0].toLowerCase();
  return BUILTIN_LANGUAGE_CODES.includes(base);
}

const STORAGE_INDEX_KEY = '@bubble_phrasebook_downloaded_index';
const PACK_KEY_PREFIX = '@bubble_phrasebook_pack_';

// In-memory cache for ultra-fast instant lookups during active session
const memoryCache = new Map();

/**
 * Get array of downloaded language codes from native AsyncStorage
 * @returns {Promise<string[]>}
 */
export async function getDownloadedLanguageCodes() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_INDEX_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (err) {
    console.warn('[phrasebookStorage] Failed to read downloaded index', err);
    return [];
  }
}

/**
 * Check if a language is available offline (either built-in or downloaded)
 * @param {string} langCode
 * @param {string[]} downloadedList
 * @returns {boolean}
 */
export function isLanguageAvailableOffline(langCode, downloadedList = []) {
  if (isBuiltinLanguage(langCode)) return true;
  const base = (langCode || '').split('-')[0].toLowerCase();
  return downloadedList.includes(base);
}

/**
 * Load a downloaded language pack from native AsyncStorage or memory cache
 * @param {string} langCode
 * @returns {Promise<Record<string, string> | null>}
 */
export async function loadLanguagePack(langCode) {
  const base = (langCode === 'cmn' ? 'zh' : (langCode || '')).split('-')[0].toLowerCase();
  if (memoryCache.has(base)) {
    const cached = memoryCache.get(base);
    if (!isCorruptedDummy(cached)) {
      return cached;
    }
  }

  try {
    const raw = await AsyncStorage.getItem(PACK_KEY_PREFIX + base);
    if (raw) {
      const data = JSON.parse(raw);
      if (!isCorruptedDummy(data)) {
        memoryCache.set(base, data);
        return data;
      }
    }

    // If corrupted dummy from previous version or available in curated packs, upgrade it!
    if (DOWNLOADABLE_PACKS[base]) {
      const fresh = DOWNLOADABLE_PACKS[base];
      await AsyncStorage.setItem(PACK_KEY_PREFIX + base, JSON.stringify(fresh));
      memoryCache.set(base, fresh);
      return fresh;
    }

    return null;
  } catch (err) {
    console.warn('[phrasebookStorage] Failed to load pack for', base, err);
    return DOWNLOADABLE_PACKS[base] || null;
  }
}

/**
 * Save a newly downloaded language pack permanently into native AsyncStorage
 * @param {string} langCode
 * @param {Record<string, string>} packData - { [phraseId]: translatedText }
 * @returns {Promise<boolean>}
 */
export async function saveDownloadedLanguagePack(langCode, packData) {
  const base = (langCode === 'cmn' ? 'zh' : (langCode || '')).split('-')[0].toLowerCase();
  try {
    // Save pack data permanently to device disk
    await AsyncStorage.setItem(PACK_KEY_PREFIX + base, JSON.stringify(packData));
    memoryCache.set(base, packData);

    // Update index
    const current = await getDownloadedLanguageCodes();
    if (!current.includes(base)) {
      const updated = [...current, base];
      await AsyncStorage.setItem(STORAGE_INDEX_KEY, JSON.stringify(updated));
    }
    return true;
  } catch (err) {
    console.warn('[phrasebookStorage] Failed to save pack for', base, err);
    return false;
  }
}

/**
 * Delete a downloaded language pack permanently from device storage
 * @param {string} langCode
 * @returns {Promise<boolean>}
 */
export async function deleteDownloadedLanguagePack(langCode) {
  const base = (langCode === 'cmn' ? 'zh' : (langCode || '')).split('-')[0].toLowerCase();
  try {
    await AsyncStorage.removeItem(PACK_KEY_PREFIX + base);
    memoryCache.delete(base);

    const current = await getDownloadedLanguageCodes();
    const updated = current.filter(c => c !== base);
    await AsyncStorage.setItem(STORAGE_INDEX_KEY, JSON.stringify(updated));
    return true;
  } catch (err) {
    console.warn('[phrasebookStorage] Failed to delete pack for', base, err);
    return false;
  }
}

/**
 * Calculate approximate storage space used by downloaded packs
 * @returns {Promise<{ bytes: number, formatted: string, count: number }>}
 */
export async function getStorageUsage(knownCodes) {
  try {
    const codes = knownCodes ?? await getDownloadedLanguageCodes();
    const entries = codes.length ? await AsyncStorage.multiGet(codes.map(code => PACK_KEY_PREFIX + code)) : [];
    const totalBytes = entries.reduce((sum, [, value]) => sum + (value?.length || 0) * 2, 0);
    const kb = (totalBytes / 1024).toFixed(1);
    return {
      bytes: totalBytes,
      formatted: `${kb} KB`,
      count: codes.length,
    };
  } catch {
    return { bytes: 0, formatted: '0 KB', count: 0 };
  }
}
