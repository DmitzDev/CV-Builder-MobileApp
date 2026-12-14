import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import {
  ACTIVE_PROFILE_KEY,
  PROFILES_STORAGE_KEY,
  THEME_STORAGE_KEY,
  createProfileFromTrack,
  normalizeCVData,
  normalizeProfile,
} from '../data/sampleData';

/**
 * 100% On-Device Local Vault — all CV drafts live strictly on the user's phone.
 * Zero network calls, zero accounts, works completely offline.
 */
export async function loadVault() {
  try {
    const [rawProfiles, savedActiveId] = await Promise.all([
      AsyncStorage.getItem(PROFILES_STORAGE_KEY),
      AsyncStorage.getItem(ACTIVE_PROFILE_KEY),
    ]);

    if (rawProfiles) {
      const parsed = JSON.parse(rawProfiles);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const profiles = parsed.map(normalizeProfile);
        const activeId = profiles.some((p) => p.id === savedActiveId)
          ? savedActiveId
          : profiles[0].id;
        return { profiles, activeId, isFirstLaunch: false };
      }
    }
  } catch {
    // Fall back to fresh default profile
  }

  const starter = createProfileFromTrack('freshgrad', { useSample: true });
  return { profiles: [starter], activeId: starter.id, isFirstLaunch: true };
}

export async function saveVault(profiles, activeId) {
  try {
    await Promise.all([
      AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles)),
      AsyncStorage.setItem(ACTIVE_PROFILE_KEY, String(activeId || '')),
    ]);
  } catch {
    // Ignore storage quota warnings gracefully
  }
}

export async function loadThemeMode() {
  try {
    const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export async function saveThemeMode(mode) {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore
  }
}

/**
 * Offline JSON Backup Export (compatible with cvbuildermd.vercel.app Web App v2 schema)
 */
export async function exportProfileJson(profile) {
  const payload = {
    version: 2,
    profile: {
      name: profile.name,
      trackId: profile.trackId,
      template: profile.template,
      themeColor: '#0f172a',
      font: profile.font,
      density: profile.density || 'normal',
      sectionOrder: profile.sectionOrder,
      hiddenSections: profile.hiddenSections,
    },
    ...profile.data,
  };

  const slug = (profile.data?.personal?.fullName || profile.name || 'cv_backup')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  const file = new File(Paths.cache, `${slug || 'cv'}_backup.json`);
  file.write(JSON.stringify(payload, null, 2));

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Save CV JSON Backup',
    });
  }
  return file.uri;
}

/**
 * Offline JSON Backup Import (reads local .json file from phone storage)
 */
export async function importProfileJson() {
  const res = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });

  if (res.canceled || !res.assets || res.assets.length === 0) {
    return null;
  }

  const asset = res.assets[0];
  const file = new File(asset.uri);
  const rawText = await file.text();
  const parsed = JSON.parse(rawText);

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON backup file.');
  }

  const meta = parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : {};
  return {
    meta,
    data: normalizeCVData(parsed),
  };
}
