import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE = '@bubble_profile';
const PAIR = '@bubble_language_pair';

function parseRecord(raw) {
  try {
    const value = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch { return null; }
}

export async function readLocalSession() {
  const entries = Object.fromEntries(await AsyncStorage.multiGet([PROFILE, PAIR]));
  const profile = parseRecord(entries[PROFILE]);
  const pair = parseRecord(entries[PAIR]);
  return {
    profile: typeof profile?.fullName === 'string' && profile.fullName.trim() ? profile : null,
    pair: pair?.source?.code && pair?.target?.code && pair.source.code !== pair.target.code ? pair : null,
  };
}

export function saveLocalProfile(profile) {
  return AsyncStorage.setItem(PROFILE, JSON.stringify(profile));
}

export function saveLanguagePair(source,target) {
  return AsyncStorage.setItem(PAIR, JSON.stringify({source,target}));
}
