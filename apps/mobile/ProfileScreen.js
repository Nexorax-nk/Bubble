import TranslationDownloads from './TranslationDownloads';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, BackHandler, FlatList, Image, Linking, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Switch, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Rect, Stop } from 'react-native-svg';
import { POPULAR_COUNTRIES, POPULAR_LANGUAGES } from './ProfileSetup';
import { ALL_COUNTRIES } from './countriesData';
import { LIVE_LANGUAGES } from './liveLanguages';
import {
  BUILTIN_LANGUAGE_CODES,
  getDownloadedLanguageCodes,
  saveDownloadedLanguagePack,
  deleteDownloadedLanguagePack,
  getStorageUsage,
  isBuiltinLanguage,
} from './phrasebookStorage';
import {
  DOWNLOADABLE_PACKS,
  downloadLanguagePack,
  getPackEstimatedSize,
} from './phrasebookPacks';

const BUILTIN_LANGUAGES = [
  { code: 'en-US', name: 'English (US)', native: 'English', flag: '🇺🇸' },
  { code: 'ja-JP', name: 'Japanese', native: '日本語', flag: '🇯🇵' },
  { code: 'es-US', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
  { code: 'fr-FR', name: 'French', native: 'Français', flag: '🇫🇷' },
  { code: 'de-DE', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
  { code: 'hi-IN', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  { code: 'cmn', name: 'Mandarin Chinese', native: '中文', flag: '🇨🇳' },
  { code: 'ko-KR', name: 'Korean', native: '한국어', flag: '🇰🇷' },
  { code: 'it-IT', name: 'Italian', native: 'Italiano', flag: '🇮🇹' },
  { code: 'pt-BR', name: 'Portuguese', native: 'Português', flag: '🇧🇷' },
  { code: 'ar-EG', name: 'Arabic', native: 'العربية', flag: '🇪🇬' },
  { code: 'ru-RU', name: 'Russian', native: 'Русский', flag: '🇷🇺' },
  { code: 'th-TH', name: 'Thai', native: 'ไทย', flag: '🇹🇭' },
  { code: 'vi-VN', name: 'Vietnamese', native: 'Tiếng Việt', flag: '🇻🇳' },
];

const ink = '#112d33';
const teal = '#008b80';
const muted = '#65868c';

export function AvatarImage({ uri, size = 96, scale = 1 }) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: '100%', height: '100%', borderRadius: size / 2 }}
        resizeMode="cover"
      />
    );
  }

  // Beautiful high-res 3D stylized profile avatar portrait
  return (
    <Image
      source={require('./assets/profile_default.webp')}
      style={{ width: '100%', height: '100%', borderRadius: size / 2 }}
      resizeMode="cover"
    />
  );
}

function Icon({ name, size = 20, color = teal }) {
  const icons = {
    Gear: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.8" />
        <Path
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"
          stroke={color}
          strokeWidth="1.8"
        />
      </Svg>
    ),
    ChevronLeft: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    ChevronRight: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M9 18l6-6-6-6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    ChevronDown: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M6 9l6 6 6-6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    EditPencil: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M12 20h9 M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Camera: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx="12" cy="13" r="4" stroke={color} strokeWidth="1.9" />
      </Svg>
    ),
    Globe: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.8" />
        <Path d="M2 12h20 M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke={color} strokeWidth="1.8" />
      </Svg>
    ),
    Translate: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M4 5h7M7 2v3M4 11c1.5 2 3.5 3.5 6 4M7 8a9.8 9.8 0 0 0 3 6M13 20l4-9 4 9M14.5 16.5h5" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Pin: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke={color} strokeWidth="1.8" />
        <Circle cx="12" cy="10" r="3" stroke={color} strokeWidth="1.8" />
      </Svg>
    ),
    Clock: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.8" />
        <Path d="M12 6v6l4 2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    Bookmark: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Download: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    User: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth="1.8" />
      </Svg>
    ),
    Mail: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="2" y="4" width="20" height="16" rx="2" stroke={color} strokeWidth="1.8" />
        <Path d="M22 6l-10 7L2 6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    Chip: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="4" y="4" width="16" height="16" rx="2" stroke={color} strokeWidth="1.8" />
        <Path d="M9 9h6v6H9z M9 1v3 M15 1v3 M9 20v3 M15 20v3 M20 9h3 M20 14h3 M1 9h3 M1 14h3" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    Bell: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    Moon: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Shield: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M9 12l2 2 4-4" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Help: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.8" />
        <Path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3 M12 17h.01" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    Info: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.8" />
        <Path d="M12 16v-4 M12 8h.01" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    Check: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Search: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="2" />
        <Path d="M21 21l-4.35-4.35" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </Svg>
    ),
    Trash: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M3 6h18 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6 M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M10 11v6 M14 11v6" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Database: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M21 5c0 1.66-4 3-9 3s-9-1.34-9-3 4-3 9-3 9 1.34 9 3z" stroke={color} strokeWidth="1.8" />
        <Path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" stroke={color} strokeWidth="1.8" />
        <Path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" stroke={color} strokeWidth="1.8" />
      </Svg>
    ),
    Swap: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M8 7h12m0 0l-4-4m4 4l-4 4m-8 6H4m0 0l4 4m-4-4l4-4" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Mic: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M19 10v2a7 7 0 0 1-14 0v-2 M12 19v4 M8 23h8" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Chat: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    BookOpen: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-2H2z M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-2h7z" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    Package: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M16.5 9.4L7.55 4.24 M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    RadioChecked: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="9" stroke={teal} strokeWidth="2" />
        <Circle cx="12" cy="12" r="4.5" fill={teal} />
      </Svg>
    ),
    RadioUnchecked: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="9" stroke="#b0c5c1" strokeWidth="1.8" />
      </Svg>
    ),
    Lock: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="11" width="18" height="11" rx="2" stroke={color} strokeWidth="1.8" />
        <Path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    Zap: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  };

  return icons[name] || null;
}

export default function ProfileScreen({ profile, onUpdateProfile, onBack, onScreenChange, scale = 1 }) {
  const inset = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Platform.OS === 'web' ? Math.min(432, width) : width;

  // Active view: 'main' | 'edit' | 'settings' | 'offline'
  const [screen, setScreen] = useState('main');
  const [previousScreen, setPreviousScreen] = useState('main');

  const changeScreen = (newScreen) => {
    setPreviousScreen(screen);
    setScreen(newScreen);
    if (onScreenChange) onScreenChange(newScreen);
  };

  // Settings Detail Modal: 'ai' | 'help' | 'about' | 'translation_prefs' | 'appearance' | 'privacy' | null
  const [settingsModal, setSettingsModal] = useState(null);

  // Settings preferences state
  const [aiMode, setAiMode] = useState('auto'); // 'auto' | 'online' | 'offline'
  const [autoDetect, setAutoDetect] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [slowSpeech, setSlowSpeech] = useState(false);
  const [showPhonetics, setShowPhonetics] = useState(true);
  const [colloquial, setColloquial] = useState(true);
  const [saveHistory, setSaveHistory] = useState(true);

  useEffect(() => {
    const onBackPress = () => {
      if (settingsModal !== null) {
        setSettingsModal(null);
        return true;
      } else if (pickerVisible) {
        setPickerVisible(false);
        if (returnToSettingsModal) {
          setSettingsModal(returnToSettingsModal);
          setReturnToSettingsModal(null);
        }
        return true;
      } else if (avatarModalVisible) {
        setAvatarModalVisible(false);
        return true;
      } else if (screen === 'offline') {
        changeScreen(previousScreen === 'settings' ? 'settings' : 'main');
        return true;
      } else if (screen !== 'main') {
        changeScreen('main');
        return true;
      } else if (onBack) {
        onBack();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [screen, previousScreen, onBack, settingsModal, pickerVisible, avatarModalVisible]);

  // Load persisted settings
  useEffect(() => {
    (async () => {
      try {
        const savedNotifications = await AsyncStorage.getItem('@bubble_notifications');
        if (savedNotifications !== null) setNotifications(savedNotifications === 'true');
        const savedMode = await AsyncStorage.getItem('@bubble_ai_mode');
        if (savedMode) setAiMode(savedMode);
        const savedAutoDetect = await AsyncStorage.getItem('@bubble_auto_detect');
        if (savedAutoDetect !== null) setAutoDetect(savedAutoDetect === 'true');
        const savedAutoSpeak = await AsyncStorage.getItem('@bubble_auto_speak');
        if (savedAutoSpeak !== null) setAutoSpeak(savedAutoSpeak === 'true');
        const savedSlowSpeech = await AsyncStorage.getItem('@bubble_slow_speech');
        if (savedSlowSpeech !== null) setSlowSpeech(savedSlowSpeech === 'true');
        const savedPhonetics = await AsyncStorage.getItem('@bubble_show_phonetics');
        if (savedPhonetics !== null) setShowPhonetics(savedPhonetics === 'true');
        const savedColloquial = await AsyncStorage.getItem('@bubble_colloquial');
        if (savedColloquial !== null) setColloquial(savedColloquial === 'true');
        const savedHistory = await AsyncStorage.getItem('@bubble_save_history');
        if (savedHistory !== null) setSaveHistory(savedHistory === 'true');
      } catch (err) {
        // ignore
      }
    })();
  }, []);

  const handleSelectAiMode = async (mode) => {
    setAiMode(mode);
    try {
      await AsyncStorage.setItem('@bubble_ai_mode', mode);
    } catch (e) {}
    setSettingsModal(null);
  };

  const handleContactSupport = () => {
    const email = 'naveenkumarat24@gmail.com';
    const subject = encodeURIComponent('Bubble App Support & Feedback');
    const url = `mailto:${email}?subject=${subject}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Contact Support', `You can email us directly at:\n\n${email}`);
    });
  };

  const handleClearCache = () => {
    const doClear = async () => {
      try {
        await AsyncStorage.multiRemove([
          '@bubble_phrasebook_downloaded_index',
          '@bubble_ai_mode',
        ]);
        await refreshStorage();
        showInfo('Cache Cleared', 'Downloaded language cache and temporary data have been cleared.');
        setSettingsModal(null);
      } catch (e) {
        showInfo('Error', 'Could not clear cache.');
      }
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm && window.confirm('Clear all local app cache and history?')) {
        doClear();
      }
    } else {
      Alert.alert(
        'Clear App Cache',
        'This will reset downloaded language cache and local preferences. Are you sure?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Clear', style: 'destructive', onPress: doClear },
        ]
      );
    }
  };

  // Default fallbacks from ALL_COUNTRIES and LIVE_LANGUAGES
  const countries = ALL_COUNTRIES || [];
  const languages = LIVE_LANGUAGES || [];
  const defaultCountry = countries.find(c => c.code === 'IN') || { code: 'IN', name: 'India', flag: '🇮🇳' };
  const defaultNative = languages.find(l => l.code === 'en-US') || { code: 'en-US', name: 'English (US)', flag: '🇺🇸', native: 'English' };
  const defaultTarget = languages.find(l => l.code === 'ja-JP') || { code: 'ja-JP', name: 'Japanese', flag: '🇯🇵', native: '日本語' };

  // User Profile Data
  const [userProfile, setUserProfile] = useState({
    ...profile,
    fullName: profile?.fullName || 'Traveler',
    email: profile?.email || '',
    language: profile?.language || defaultNative,
    targetLanguage: profile?.targetLanguage || defaultTarget,
    country: profile?.country || defaultCountry,
    avatarUri: profile?.avatarUri || null, // default is null (uses default avatar)
  });

  useEffect(() => {
    if (profile) {
      setUserProfile(prev => ({
        ...prev,
        ...profile,
        language: profile.language || prev.language,
        targetLanguage: profile.targetLanguage || prev.targetLanguage,
        country: profile.country || prev.country,
      }));
    }
  }, [profile]);

  // Edit screen state
  const [editName, setEditName] = useState(userProfile.fullName);
  const [editEmail, setEditEmail] = useState(userProfile.email);
  const [editNative, setEditNative] = useState(userProfile.language);
  const [editTarget, setEditTarget] = useState(userProfile.targetLanguage);
  const [editCountry, setEditCountry] = useState(userProfile.country);
  const [editAvatarUri, setEditAvatarUri] = useState(userProfile.avatarUri);

  // Pickers modal
  const [pickerType, setPickerType] = useState(null); // 'native' | 'target' | 'country'
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [returnToSettingsModal, setReturnToSettingsModal] = useState(null);

  const closePickerModal = () => {
    setPickerVisible(false);
    if (returnToSettingsModal) {
      setSettingsModal(returnToSettingsModal);
      setReturnToSettingsModal(null);
    }
  };


  const openPicker = (type) => {
    setPickerType(type);
    setPickerSearch('');
    setPickerVisible(true);
  };

  const openPickerFromSettings = (type) => {
    setReturnToSettingsModal('translation_prefs');
    setSettingsModal(null);
    openPicker(type);
  };

  const handleSwapLanguages = () => {
    const newNative = userProfile.targetLanguage || defaultTarget;
    const newTarget = userProfile.language || defaultNative;
    const updated = {
      ...userProfile,
      language: newNative,
      targetLanguage: newTarget,
    };
    setUserProfile(updated);
    setEditNative(newNative);
    setEditTarget(newTarget);
    if (onUpdateProfile) {
      onUpdateProfile(updated);
    }
  };

  // Storage & Offline Languages state
  const [downloadedCodes, setDownloadedCodes] = useState([]);
  const [storageInfo, setStorageInfo] = useState({ bytes: 0, formatted: '0 KB', count: 0 });
  const [downloadingCode, setDownloadingCode] = useState(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [packTab,setPackTab] = useState('Translation');
  const [offlineSearch, setOfflineSearch] = useState('');

  const refreshStorage = async () => {
    try {
      const codes = await getDownloadedLanguageCodes();
      setDownloadedCodes(codes);
      const usage = await getStorageUsage(codes);
      setStorageInfo(usage);
    } catch (err) {
      console.warn('Storage refresh error:', err);
    }
  };

  useEffect(() => {
    refreshStorage();
  }, []);


  const handleDownloadPack = async (item) => {
    const base = (item.code === 'cmn' ? 'zh' : item.code).split('-')[0].toLowerCase();
    setDownloadingCode(base);
    setDownloadProgress(15);
    try {
      const packData = await downloadLanguagePack(base, (p) => {
        setDownloadProgress(p);
      });
      await saveDownloadedLanguagePack(base, packData);
      await refreshStorage();
      showInfo('Pack Downloaded', `${item.name} (${item.native || ''}) is now available offline!`);
    } catch (err) {
      console.warn('Failed to download pack:', err);
      showInfo('Download Error', 'Could not complete offline pack download. Please try again.');
    } finally {
      setDownloadingCode(null);
      setDownloadProgress(0);
    }
  };

  const handleDeletePack = (code, langName) => {
    const executeDelete = async () => {
      try {
        await deleteDownloadedLanguagePack(code);
        await refreshStorage();
        showInfo('Pack Removed', `${langName} offline pack has been removed.`);
      } catch (err) {
        console.warn('Delete pack error:', err);
      }
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm && window.confirm(`Delete ${langName} offline pack? You can re-download it anytime.`)) {
        executeDelete();
      } else {
        executeDelete();
      }
    } else {
      Alert.alert(
        'Delete Offline Pack',
        `Remove ${langName} from offline storage? You can re-download it anytime.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: executeDelete },
        ]
      );
    }
  };

  // Search filtering for Offline Languages screen
  const [installedLanguages, availableLanguages, filteredBuiltin] = React.useMemo(() => {
    if (screen !== 'offline') return [[], [], []];
    const oq = offlineSearch.toLowerCase().trim();

    const installedLanguages = LIVE_LANGUAGES.filter(l => {
      const base = (l.code === 'cmn' ? 'zh' : l.code).split('-')[0].toLowerCase();
      const isDownloaded = downloadedCodes.includes(base);
      if (!isDownloaded) return false;
      if (!oq) return true;
      return (
        l.name.toLowerCase().includes(oq) ||
        (l.native && l.native.toLowerCase().includes(oq)) ||
        l.code.toLowerCase().includes(oq)
      );
    });

    const availableLanguages = LIVE_LANGUAGES.filter(l => {
      const base = (l.code === 'cmn' ? 'zh' : l.code).split('-')[0].toLowerCase();
      if (downloadedCodes.includes(base) || isBuiltinLanguage(base)) return false;
      if (!oq) return true;
      return (
        l.name.toLowerCase().includes(oq) ||
        (l.native && l.native.toLowerCase().includes(oq)) ||
        l.code.toLowerCase().includes(oq)
      );
    }).sort((a, b) => {
      const aBase = (a.code === 'cmn' ? 'zh' : a.code).split('-')[0].toLowerCase();
      const bBase = (b.code === 'cmn' ? 'zh' : b.code).split('-')[0].toLowerCase();
      const aCurated = Boolean(DOWNLOADABLE_PACKS[aBase]);
      const bCurated = Boolean(DOWNLOADABLE_PACKS[bBase]);
      if (aCurated && !bCurated) return -1;
      if (!aCurated && bCurated) return 1;
      return a.name.localeCompare(b.name);
    });

    const filteredBuiltin = BUILTIN_LANGUAGES.filter(l => {
      if (!oq) return true;
      return (
        l.name.toLowerCase().includes(oq) ||
        (l.native && l.native.toLowerCase().includes(oq)) ||
        l.code.toLowerCase().includes(oq)
      );
    });
    return [installedLanguages, availableLanguages, filteredBuiltin];
  }, [screen, downloadedCodes, offlineSearch]);

  // Search filtering for modal picker
  const pq = pickerSearch.toLowerCase().trim();
  const pickerCountries = !pickerVisible || pickerType !== 'country' ? [] : ALL_COUNTRIES.filter(c =>
    !pq ||
    c.name.toLowerCase().includes(pq) ||
    c.code.toLowerCase().includes(pq)
  );

  const pickerLanguages = !pickerVisible || pickerType === 'country' ? [] : LIVE_LANGUAGES.filter(l =>
    !pq ||
    l.name.toLowerCase().includes(pq) ||
    (l.native && l.native.toLowerCase().includes(pq)) ||
    l.code.toLowerCase().includes(pq)
  );

  // Settings state
  const [notifications, setNotifications] = useState(true);
  const [dialogInfo, setDialogInfo] = useState(null);

  const showInfo = (title, message) => {
    if (Platform.OS === 'web') {
      setDialogInfo({ title, message });
    } else {
      Alert.alert(title, message);
    }
  };

  const pickAvatarImage = async () => {
    try {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Please grant photo library access to upload a profile photo.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedUri = result.assets[0].uri;
        setEditAvatarUri(selectedUri);
        const updated = { ...userProfile, avatarUri: selectedUri };
        setUserProfile(updated);
        if (onUpdateProfile) onUpdateProfile(updated);
        setAvatarModalVisible(false);
      }
    } catch (err) {
      console.warn('Avatar picker error:', err);
    }
  };

  const resetToDefaultAvatar = () => {
    setEditAvatarUri(null);
    const updated = { ...userProfile, avatarUri: null };
    setUserProfile(updated);
    if (onUpdateProfile) onUpdateProfile(updated);
    setAvatarModalVisible(false);
  };

  const handleSave = () => {
    const updated = {
      ...userProfile,
      fullName: editName.trim() || 'Traveler',
      email: editEmail.trim() || '',
      language: editNative,
      targetLanguage: editTarget,
      country: editCountry,
      avatarUri: editAvatarUri,
    };
    setUserProfile(updated);
    if (onUpdateProfile) onUpdateProfile(updated);
    changeScreen('main');
  };

  return (
    <View style={s.container}>
      <LinearGradient colors={['#e8f8f6', '#f5fcfa', '#d9f2ee']} style={{ width: w, flex: 1, paddingTop: inset.top }}>
        {/* ========================================================================= */}
        {/* SCREEN 1: PROFILE MAIN VIEW                                               */}
        {/* ========================================================================= */}
        {screen === 'main' && (
          <View style={{ flex: 1 }}>
            {/* Top Bar with beautiful "Profile" header */}
            <View style={s.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to Translate"
                onPress={onBack}
                style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.65 }]}
              >
                <Icon name="ChevronLeft" size={24} color={ink} />
              </Pressable>
              <Text style={[s.topBarTitle, { fontSize: Math.round(18 * scale) }]}>Profile</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView
              contentContainerStyle={s.contentScroll}
              showsVerticalScrollIndicator={false}
            >
              {/* Banner Illustration & Overlapping Avatar */}
              <View style={s.heroContainer}>
                <Image
                  source={require('./assets/onboarding/profile banner.webp')}
                  style={[s.fujiBg, { height: Math.round(155 * scale) }]}
                  resizeMode="cover"
                />
                <View style={s.avatarCenterWrap}>
                  <View
                    style={[
                      s.avatarCircle,
                      {
                        width: Math.round(96 * scale),
                        height: Math.round(96 * scale),
                        borderRadius: Math.round(48 * scale),
                      },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Profile Photo"
                      onPress={() => setAvatarModalVisible(true)}
                      style={{ width: '100%', height: '100%', borderRadius: Math.round(48 * scale), overflow: 'hidden' }}
                    >
                      <AvatarImage uri={userProfile.avatarUri} size={Math.round(96 * scale)} scale={scale} />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Upload or Change Photo"
                      onPress={() => setAvatarModalVisible(true)}
                      style={({ pressed }) => [s.editPencilBadge, pressed && { transform: [{ scale: 0.92 }] }]}
                    >
                      <Icon name="Camera" size={13} color="#ffffff" />
                    </Pressable>
                  </View>
                </View>
              </View>

              {/* User Name & Email */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit Profile"
                onPress={() => {
                  setEditName(userProfile.fullName);
                  setEditEmail(userProfile.email);
                  setEditNative(userProfile.language);
                  setEditTarget(userProfile.targetLanguage);
                  setEditCountry(userProfile.country);
                  setEditAvatarUri(userProfile.avatarUri);
                  changeScreen('edit');
                }}
                style={({ pressed }) => [s.userInfoWrap, pressed && { opacity: 0.8 }]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={[s.userName, { fontSize: Math.round(22 * scale) }]}>{userProfile.fullName}</Text>
                  <Icon name="EditPencil" size={14} color="#5e8288" />
                </View>
                <Text style={[s.userEmail, { fontSize: Math.round(13 * scale) }]}>{userProfile.email}</Text>
              </Pressable>

              {/* Card 1: Languages & Country */}
              <View style={s.card}>
                <Pressable
                  onPress={() => openPicker('native')}
                  style={({ pressed }) => [s.cardRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.cardRowLeft}>
                    <Icon name="Globe" size={20} color={teal} />
                    <Text style={s.cardRowLabel}>Native Language</Text>
                  </View>
                  <View style={s.cardRowRight}>
                    <Text style={s.cardRowValue}>
                      {userProfile.language?.flag || '🌐'} {userProfile.language?.name || 'English'}
                    </Text>
                    <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                  </View>
                </Pressable>

                <View style={s.cardDivider} />

                <Pressable
                  onPress={() => openPicker('target')}
                  style={({ pressed }) => [s.cardRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.cardRowLeft}>
                    <Icon name="Translate" size={20} color={teal} />
                    <Text style={s.cardRowLabel}>Translate To</Text>
                  </View>
                  <View style={s.cardRowRight}>
                    <Text style={s.cardRowValue}>
                      {userProfile.targetLanguage?.flag || '🌐'} {userProfile.targetLanguage?.name || 'Japanese'}
                    </Text>
                    <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                  </View>
                </Pressable>

                <View style={s.cardDivider} />

                <Pressable
                  onPress={() => openPicker('country')}
                  style={({ pressed }) => [s.cardRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.cardRowLeft}>
                    <Icon name="Pin" size={20} color={teal} />
                    <Text style={s.cardRowLabel}>Home Country</Text>
                  </View>
                  <View style={s.cardRowRight}>
                    <Text style={s.cardRowValue}>
                      {userProfile.country?.flag || '🌐'} {userProfile.country?.name || 'India'}
                    </Text>
                    <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                  </View>
                </Pressable>
              </View>

              {/* Card 2: History, Offline, Settings */}
              <View style={s.card}>
                <Pressable
                  onPress={() => showInfo('Translation History', '128 translations completed. Your voice and text queries are stored locally on this device.')}
                  style={({ pressed }) => [s.cardRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.cardRowLeft}>
                    <Icon name="Clock" size={20} color={teal} />
                    <Text style={s.cardRowLabel}>Translation History</Text>
                  </View>
                  <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                </Pressable>

                <View style={s.cardDivider} />

                <Pressable
                  onPress={() => changeScreen('offline')}
                  style={({ pressed }) => [s.cardRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.cardRowLeft}>
                    <Icon name="Download" size={20} color={teal} />
                    <Text style={s.cardRowLabel}>Offline Languages</Text>
                  </View>
                  <View style={s.cardRowRight}>
                    <Text style={s.cardRowValue}>
                      Manage
                    </Text>
                    <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                  </View>
                </Pressable>

                <View style={s.cardDivider} />

                <Pressable
                  onPress={() => changeScreen('settings')}
                  style={({ pressed }) => [s.cardRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.cardRowLeft}>
                    <Icon name="Gear" size={20} color={teal} />
                    <Text style={s.cardRowLabel}>Settings</Text>
                  </View>
                  <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                </Pressable>
              </View>
            </ScrollView>
          </View>
        )}

        {/* ========================================================================= */}
        {/* SCREEN 2: EDIT PROFILE VIEW                                               */}
        {/* ========================================================================= */}
        {screen === 'edit' && (
          <View style={{ flex: 1 }}>
            {/* Top Bar */}
            <View style={s.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                onPress={() => changeScreen('main')}
                style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}
              >
                <Icon name="ChevronLeft" size={24} color={ink} />
              </Pressable>
              <Text style={[s.topBarTitle, { fontSize: Math.round(18 * scale) }]}>Edit Profile</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={s.contentScroll} showsVerticalScrollIndicator={false}>
              {/* Centered Avatar with Camera Badge */}
              <View style={{ alignItems: 'center', marginTop: 10, marginBottom: 18 }}>
                <View
                  style={[
                    s.avatarCircle,
                    {
                      width: Math.round(96 * scale),
                      height: Math.round(96 * scale),
                      borderRadius: Math.round(48 * scale),
                    },
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Profile Photo"
                    onPress={() => setAvatarModalVisible(true)}
                    style={{ width: '100%', height: '100%', borderRadius: Math.round(48 * scale), overflow: 'hidden' }}
                  >
                    <AvatarImage uri={editAvatarUri} size={Math.round(96 * scale)} scale={scale} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Change Photo"
                    onPress={() => setAvatarModalVisible(true)}
                    style={s.cameraBadge}
                  >
                    <Icon name="Camera" size={14} color="#ffffff" />
                  </Pressable>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Change Photo"
                  onPress={() => setAvatarModalVisible(true)}
                  style={({ pressed }) => [{ marginTop: 8, paddingHorizontal: 12, paddingVertical: 4 }, pressed && { opacity: 0.7 }]}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: teal }}>Change Photo</Text>
                </Pressable>
              </View>

              {/* Form 1: Full Name */}
              <View style={s.formGroup}>
                <View style={s.formLabelRow}>
                  <Icon name="User" size={18} color={teal} />
                  <Text style={s.formLabel}>Full Name</Text>
                </View>
                <TextInput
                  value={editName}
                  onChangeText={setEditName}
                  style={s.formInput}
                  placeholder="Full Name"
                  placeholderTextColor="#8aa6ac"
                />
              </View>

              {/* Form 2: Email */}
              <View style={s.formGroup}>
                <View style={s.formLabelRow}>
                  <Icon name="Mail" size={18} color={teal} />
                  <Text style={s.formLabel}>Email</Text>
                </View>
                <TextInput
                  value={editEmail}
                  onChangeText={setEditEmail}
                  style={s.formInput}
                  placeholder="Email"
                  placeholderTextColor="#8aa6ac"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              {/* Form 3: Native Language */}
              <View style={s.formGroup}>
                <View style={s.formLabelRow}>
                  <Icon name="Globe" size={18} color={teal} />
                  <Text style={s.formLabel}>Native Language</Text>
                </View>
                <Pressable
                  onPress={() => openPicker('native')}
                  style={s.formDropdown}
                >
                  <Text style={s.formDropdownText}>
                    {editNative?.flag || '🌐'}  {editNative?.name || 'English'} {editNative?.native ? `(${editNative.native})` : ''}
                  </Text>
                  <Icon name="ChevronDown" size={18} color="#57787f" />
                </Pressable>
              </View>

              {/* Form 4: Preferred Translation Language */}
              <View style={s.formGroup}>
                <View style={s.formLabelRow}>
                  <Icon name="Translate" size={18} color={teal} />
                  <Text style={s.formLabel}>Preferred Translation Language</Text>
                </View>
                <Pressable
                  onPress={() => openPicker('target')}
                  style={s.formDropdown}
                >
                  <Text style={s.formDropdownText}>
                    {editTarget?.flag || '🌐'}  {editTarget?.name || 'Japanese'} {editTarget?.native ? `(${editTarget.native})` : ''}
                  </Text>
                  <Icon name="ChevronDown" size={18} color="#57787f" />
                </Pressable>
              </View>

              {/* Form 5: Home Country */}
              <View style={s.formGroup}>
                <View style={s.formLabelRow}>
                  <Icon name="Pin" size={18} color={teal} />
                  <Text style={s.formLabel}>Home Country</Text>
                </View>
                <Pressable
                  onPress={() => openPicker('country')}
                  style={s.formDropdown}
                >
                  <Text style={s.formDropdownText}>
                    {editCountry?.flag || '🌐'}  {editCountry?.name || 'India'}
                  </Text>
                  <Icon name="ChevronDown" size={18} color="#57787f" />
                </Pressable>
              </View>

              {/* Save Changes Button */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Save Changes"
                onPress={handleSave}
                style={({ pressed }) => [s.saveBtn, pressed && { opacity: 0.88 }]}
              >
                <Text style={s.saveBtnText}>Save Changes</Text>
              </Pressable>
            </ScrollView>
          </View>
        )}

        {/* ========================================================================= */}
        {/* SCREEN 3: SETTINGS VIEW                                                   */}
        {/* ========================================================================= */}
        {screen === 'settings' && (
          <View style={{ flex: 1 }}>
            {/* Top Bar */}
            <View style={s.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                onPress={() => changeScreen('main')}
                style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}
              >
                <Icon name="ChevronLeft" size={24} color={ink} />
              </Pressable>
              <Text style={[s.topBarTitle, { fontSize: Math.round(18 * scale) }]}>Settings</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={s.contentScroll} showsVerticalScrollIndicator={false}>
              <View style={s.card}>
                {/* 1. Translation Preferences */}
                <Pressable
                  onPress={() => setSettingsModal('translation_prefs')}
                  style={({ pressed }) => [s.settingsRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.settingsLeft}>
                    <Icon name="Translate" size={20} color={teal} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingsTitle}>Translation Preferences</Text>
                      <Text style={s.settingsSub} numberOfLines={1}>
                        {userProfile.language?.name || 'English'} ⇄ {userProfile.targetLanguage?.name || 'Japanese'}
                      </Text>
                    </View>
                  </View>
                  <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                </Pressable>

                <View style={s.cardDivider} />

                {/* 2. AI Processing */}
                <Pressable
                  onPress={() => setSettingsModal('ai')}
                  style={({ pressed }) => [s.settingsRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.settingsLeft}>
                    <Icon name="Chip" size={20} color={teal} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingsTitle}>AI Processing</Text>
                      <Text style={s.settingsSub}>
                        {aiMode === 'auto'
                          ? 'Automatic (recommended)'
                          : aiMode === 'online'
                          ? 'Online Only (high precision)'
                          : 'Offline Only (zero data)'}
                      </Text>
                    </View>
                  </View>
                  <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                </Pressable>

                <View style={s.cardDivider} />

                {/* 3. Offline Languages */}
                <Pressable
                  onPress={() => changeScreen('offline')}
                  style={({ pressed }) => [s.settingsRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.settingsLeft}>
                    <Icon name="Download" size={20} color={teal} />
                    <View>
                      <Text style={s.settingsTitle}>Offline Languages</Text>
                      <Text style={s.settingsSub}>
                        Manage translation models and phrasebook packs
                      </Text>
                    </View>
                  </View>
                  <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                </Pressable>

                <View style={s.cardDivider} />

                {/* 4. Notifications */}
                <View style={s.settingsRow}>
                  <View style={s.settingsLeft}>
                    <Icon name="Bell" size={20} color={teal} />
                    <Text style={s.settingsTitle}>Notifications</Text>
                  </View>
                  <Switch
                    value={notifications}
                    onValueChange={value => {
                      setNotifications(value);
                      AsyncStorage.setItem('@bubble_notifications', String(value)).catch(() => showInfo('Could not save preference','Please retry before closing Bubble.'));
                    }}
                    trackColor={{ false: '#cde4e0', true: '#008e85' }}
                    thumbColor="#ffffff"
                  />
                </View>

                <View style={s.cardDivider} />

                {/* 5. Appearance */}
                <Pressable
                  onPress={() => setSettingsModal('appearance')}
                  style={({ pressed }) => [s.settingsRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.settingsLeft}>
                    <Icon name="Moon" size={20} color={teal} />
                    <Text style={s.settingsTitle}>Appearance</Text>
                  </View>
                  <View style={s.cardRowRight}>
                    <Text style={s.settingsValText}>System</Text>
                    <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                  </View>
                </Pressable>

                <View style={s.cardDivider} />

                {/* 6. Privacy & Data */}
                <Pressable
                  onPress={() => setSettingsModal('privacy')}
                  style={({ pressed }) => [s.settingsRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.settingsLeft}>
                    <Icon name="Shield" size={20} color={teal} />
                    <Text style={s.settingsTitle}>Privacy & Data</Text>
                  </View>
                  <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                </Pressable>

                <View style={s.cardDivider} />

                {/* 7. Help & Support */}
                <Pressable
                  onPress={() => setSettingsModal('help')}
                  style={({ pressed }) => [s.settingsRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.settingsLeft}>
                    <Icon name="Help" size={20} color={teal} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingsTitle}>Help & Support</Text>
                      <Text style={s.settingsSub} numberOfLines={1}>naveenkumarat24@gmail.com</Text>
                    </View>
                  </View>
                  <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                </Pressable>

                <View style={s.cardDivider} />

                {/* 8. About Bubble */}
                <Pressable
                  onPress={() => setSettingsModal('about')}
                  style={({ pressed }) => [s.settingsRow, pressed && { opacity: 0.7 }]}
                >
                  <View style={s.settingsLeft}>
                    <Icon name="Info" size={20} color={teal} />
                    <Text style={s.settingsTitle}>About Bubble</Text>
                  </View>
                  <View style={s.cardRowRight}>
                    <Text style={s.settingsValText}>v1.0.0</Text>
                    <Icon name="ChevronRight" size={16} color="#8aa2a7" />
                  </View>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        )}

        {/* ========================================================================= */}
        {/* SCREEN 4: OFFLINE LANGUAGES MANAGER                                       */}
        {/* ========================================================================= */}
        {screen === 'offline' && (
          <View style={{ flex: 1 }}>
            {/* Top Bar */}
            <View style={s.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                onPress={() => changeScreen(previousScreen === 'settings' ? 'settings' : 'main')}
                style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}
              >
                <Icon name="ChevronLeft" size={24} color={ink} />
              </Pressable>
              <Text style={[s.topBarTitle, { fontSize: Math.round(18 * scale) }]}>Offline Languages</Text>
              <View style={{ width: 40 }} />
            </View>

            <View style={{flexDirection:'row', paddingHorizontal:16, gap:8}}>
              {['Translation','Phrasebook'].map(tab => <Pressable key={tab} accessibilityRole="tab"
                accessibilityState={{selected:packTab === tab}} onPress={() => setPackTab(tab)}
                style={{padding:12,borderRadius:14,backgroundColor:packTab === tab ? '#c4eee7' : '#fff'}}>
                <Text style={{color:'#145b54',fontWeight:'700'}}>{tab}</Text></Pressable>)}
            </View>
            {packTab === 'Translation' ? <TranslationDownloads/> : (
            <ScrollView contentContainerStyle={s.contentScroll} showsVerticalScrollIndicator={false}>
              {/* Storage Overview Card */}
              <LinearGradient
                colors={['#00796f', '#009d90', '#25c9bc']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={s.offlineStorageCard}
              >
                <View style={s.offlineStorageTop}>
                  <View style={s.offlineStorageBadge}>
                    <Icon name="Database" size={20} color="#ffffff" />
                  </View>
                  <View style={s.offlineStorageTag}>
                    <Text style={s.offlineStorageTagText}>{storageInfo.formatted} USED</Text>
                  </View>
                </View>
                <Text style={s.offlineStorageAmount}>Offline Dictionary & Phrases</Text>
                <Text style={s.offlineStorageSub}>
                  Download language packs to translate phrases and communicate seamlessly anywhere in the world without mobile data or Wi-Fi.
                </Text>
                <View style={s.offlineStatsRow}>
                  <View style={s.offlineStatPill}>
                    <Text style={s.offlineStatPillText}>📥 {downloadedCodes.length} Extra Packs</Text>
                  </View>
                  <View style={s.offlineStatPill}>
                    <Text style={s.offlineStatPillText}>⚡ 14 Built-in Base</Text>
                  </View>
                </View>
              </LinearGradient>

              {/* Search Bar for Offline Languages */}
              <View style={s.modalSearchWrap}>
                <Icon name="Search" size={18} color="#5e8288" />
                <TextInput
                  value={offlineSearch}
                  onChangeText={setOfflineSearch}
                  placeholder="Search offline languages..."
                  placeholderTextColor="#8aa6ac"
                  style={s.modalSearchInput}
                  autoCorrect={false}
                  autoCapitalize="none"
                  clearButtonMode="while-editing"
                />
                {offlineSearch.length > 0 && (
                  <Pressable onPress={() => setOfflineSearch('')} hitSlop={8} style={s.modalSearchClear}>
                    <Text style={s.modalSearchClearText}>✕</Text>
                  </Pressable>
                )}
              </View>

              {/* SECTION 1: DOWNLOADED PACKS */}
              <View style={s.offlineSectionHeader}>
                <Text style={s.offlineSectionTitle}>
                  DOWNLOADED PACKS ({installedLanguages.length})
                </Text>
              </View>

              {installedLanguages.length === 0 ? (
                <View style={s.offlineEmptyCard}>
                  <Text style={{ fontSize: 28 }}>📦</Text>
                  <Text style={s.offlineEmptyText}>
                    No extra offline packs downloaded yet. Tap download on any language below to install it for 100% offline access.
                  </Text>
                </View>
              ) : (
                <View style={s.card}>
                  {installedLanguages.map((item, idx) => {
                    const base = (item.code === 'cmn' ? 'zh' : item.code).split('-')[0].toLowerCase();
                    return (
                      <View key={item.code}>
                        <View style={s.offlinePackRow}>
                          <View style={s.offlinePackLeft}>
                            <Text style={s.offlinePackFlag}>{item.flag}</Text>
                            <View style={{ flex: 1 }}>
                              <Text style={s.offlinePackName}>{item.name}</Text>
                              <Text style={s.offlinePackNative}>{item.native || item.name}</Text>
                              <View style={s.offlinePackMeta}>
                                <View style={s.offlinePackSizeBadge}>
                                  <Text style={s.offlinePackSizeText}>~14 KB</Text>
                                </View>
                                <View style={s.offlineBuiltinBadge}>
                                  <Text style={s.offlineBuiltinText}>✓ Ready Offline</Text>
                                </View>
                              </View>
                            </View>
                          </View>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Delete ${item.name} offline pack`}
                            onPress={() => handleDeletePack(base, item.name)}
                            style={({ pressed }) => [s.offlineDeleteBtn, pressed && { opacity: 0.6 }]}
                          >
                            <Icon name="Trash" size={17} color="#d9383a" />
                          </Pressable>
                        </View>
                        {idx < installedLanguages.length - 1 && <View style={s.cardDivider} />}
                      </View>
                    );
                  })}
                </View>
              )}

              {/* SECTION 2: AVAILABLE FOR DOWNLOAD */}
              <View style={s.offlineSectionHeader}>
                <Text style={s.offlineSectionTitle}>
                  AVAILABLE FOR DOWNLOAD ({availableLanguages.length})
                </Text>
              </View>

              <View style={s.card}>
                {availableLanguages.map((item, idx) => {
                  const base = (item.code === 'cmn' ? 'zh' : item.code).split('-')[0].toLowerCase();
                  const isCurated = Boolean(DOWNLOADABLE_PACKS[base]);
                  const isDownloading = downloadingCode === base;

                  return (
                    <View key={item.code}>
                      <View style={s.offlinePackRow}>
                        <View style={s.offlinePackLeft}>
                          <Text style={s.offlinePackFlag}>{item.flag}</Text>
                          <View style={{ flex: 1 }}>
                            <Text style={s.offlinePackName}>{item.name}</Text>
                            <Text style={s.offlinePackNative}>{item.native || item.name}</Text>
                            <View style={s.offlinePackMeta}>
                              <View style={s.offlinePackSizeBadge}>
                                <Text style={s.offlinePackSizeText}>~14 KB</Text>
                              </View>
                              {isCurated && (
                                <View style={s.offlineCuratedBadge}>
                                  <Text style={s.offlineCuratedText}>Full 99 Phrases</Text>
                                </View>
                              )}
                            </View>
                          </View>
                        </View>

                        {isDownloading ? (
                          <View style={s.offlineDownloadingBtn}>
                            <ActivityIndicator size="small" color="#00796f" />
                            <Text style={s.offlineDownloadingText}>{downloadProgress}%</Text>
                          </View>
                        ) : (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Download ${item.name} offline pack`}
                            onPress={() => handleDownloadPack(item)}
                            style={({ pressed }) => [s.offlineDownloadBtn, pressed && { opacity: 0.8 }]}
                          >
                            <Icon name="Download" size={14} color="#ffffff" />
                            <Text style={s.offlineDownloadBtnText}>Download</Text>
                          </Pressable>
                        )}
                      </View>
                      {idx < availableLanguages.length - 1 && <View style={s.cardDivider} />}
                    </View>
                  );
                })}
              </View>

              {/* SECTION 3: CORE BUILT-IN LANGUAGES */}
              <View style={s.offlineSectionHeader}>
                <Text style={s.offlineSectionTitle}>
                  CORE BUILT-IN LANGUAGES ({filteredBuiltin.length})
                </Text>
              </View>

              <View style={s.card}>
                {filteredBuiltin.map((item, idx) => (
                  <View key={item.code}>
                    <View style={s.offlinePackRow}>
                      <View style={s.offlinePackLeft}>
                        <Text style={s.offlinePackFlag}>{item.flag}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={s.offlinePackName}>{item.name}</Text>
                          <Text style={s.offlinePackNative}>{item.native}</Text>
                        </View>
                      </View>
                      <View style={s.offlineBuiltinBadge}>
                        <Text style={s.offlineBuiltinText}>✓ Built-in (Always Offline)</Text>
                      </View>
                    </View>
                    {idx < filteredBuiltin.length - 1 && <View style={s.cardDivider} />}
                  </View>
                ))}
              </View>

              <View style={{ height: 30 }} />
            </ScrollView>)}
          </View>
        )}

        {/* Modal Picker for Native, Target, or Country */}
        <Modal
          visible={pickerVisible}
          transparent
          animationType="fade"
          onRequestClose={closePickerModal}
        >
          <View style={s.modalOverlay}>
            <View style={[s.modalSheet, { width: w, maxHeight: '82%', paddingBottom: Math.max(22, inset.bottom) }]}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>
                  {pickerType === 'native'
                    ? 'Select Native Language'
                    : pickerType === 'target'
                    ? 'Select Translation Language'
                    : 'Select Home Country'}
                </Text>
                <Pressable onPress={closePickerModal} style={s.modalCloseBtn}>
                  <Text style={s.modalCloseText}>✕</Text>
                </Pressable>
              </View>

              {/* Search Bar */}
              <View style={s.modalSearchWrap}>
                <Icon name="Search" size={17} color="#5e8288" />
                <TextInput
                  value={pickerSearch}
                  onChangeText={setPickerSearch}
                  placeholder={
                    pickerType === 'country'
                      ? 'Search 195+ countries (e.g. India, Japan)...'
                      : 'Search 70+ languages (e.g. Tamil, Spanish)...'
                  }
                  placeholderTextColor="#8aa6ac"
                  style={s.modalSearchInput}
                  autoCorrect={false}
                  autoCapitalize="none"
                  clearButtonMode="while-editing"
                />
                {pickerSearch.length > 0 && (
                  <Pressable onPress={() => setPickerSearch('')} hitSlop={8} style={s.modalSearchClear}>
                    <Text style={s.modalSearchClearText}>✕</Text>
                  </Pressable>
                )}
              </View>

              <FlatList
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                data={pickerType === 'country' ? pickerCountries : pickerLanguages}
                keyExtractor={item => item.code}
                initialNumToRender={12}
                ListEmptyComponent={<View style={s.pickerEmpty}><Text style={s.pickerEmptyText}>No {pickerType === 'country' ? 'countries' : 'languages'} match "{pickerSearch}"</Text></View>}
                renderItem={({item}) => {
                  if (pickerType === 'country') {
                      const selectedCode = (screen === 'edit' ? editCountry?.code : userProfile.country?.code) || '';
                      const isSelected = selectedCode.toLowerCase() === item.code.toLowerCase();

                      return (
                        <Pressable
                          key={item.code}
                          onPress={() => {
                            if (screen === 'edit') setEditCountry(item);
                            else {
                              const updated = { ...userProfile, country: item };
                              setUserProfile(updated);
                              setEditCountry(item);
                              if (onUpdateProfile) onUpdateProfile(updated);
                            }
                            closePickerModal();
                          }}
                          style={s.pickerItem}
                        >
                          <View style={s.pickerItemLeft}>
                            <Text style={s.pickerFlag}>{item.flag}</Text>
                            <View style={{ flex: 1 }}>
                              <Text style={s.pickerItemText}>{item.name}</Text>
                              <Text style={s.pickerItemSub}>{item.code}</Text>
                            </View>
                          </View>
                          {isSelected && <Icon name="Check" size={18} color={teal} />}
                        </Pressable>
                      );
                  }

                      const current =
                        pickerType === 'native'
                          ? (screen === 'edit' ? editNative : userProfile.language)
                          : (screen === 'edit' ? editTarget : userProfile.targetLanguage);

                      const isSelected =
                        current?.code === item.code ||
                        current?.name?.toLowerCase() === item.name.toLowerCase() ||
                        (current?.code && current.code.split('-')[0] === item.code.split('-')[0]);

                      return (
                        <Pressable
                          key={item.code}
                          onPress={() => {
                            if (pickerType === 'native') {
                              if (screen === 'edit') setEditNative(item);
                              else {
                                const updated = { ...userProfile, language: item };
                                setUserProfile(updated);
                                setEditNative(item);
                                if (onUpdateProfile) onUpdateProfile(updated);
                              }
                            } else {
                              if (screen === 'edit') setEditTarget(item);
                              else {
                                const updated = { ...userProfile, targetLanguage: item };
                                setUserProfile(updated);
                                setEditTarget(item);
                                if (onUpdateProfile) onUpdateProfile(updated);
                              }
                            }
                            closePickerModal();
                          }}
                          style={s.pickerItem}
                        >
                          <View style={s.pickerItemLeft}>
                            <Text style={s.pickerFlag}>{item.flag}</Text>
                            <View style={{ flex: 1 }}>
                              <Text style={s.pickerItemText}>{item.name}</Text>
                              <Text style={s.pickerItemSub}>{item.native || item.name}</Text>
                            </View>
                          </View>
                          {isSelected && <Icon name="Check" size={18} color={teal} />}
                        </Pressable>
                      );
                }}
              />
            </View>
          </View>
        </Modal>

        {/* Avatar Options Modal */}
        <Modal
          visible={avatarModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setAvatarModalVisible(false)}
        >
          <View style={s.modalOverlay}>
            <View style={[s.modalSheet, { width: w, paddingBottom: Math.max(26, inset.bottom) }]}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>Profile Photo</Text>
                <Pressable onPress={() => setAvatarModalVisible(false)} style={s.modalCloseBtn}>
                  <Text style={s.modalCloseText}>✕</Text>
                </Pressable>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Upload Photo"
                onPress={pickAvatarImage}
                style={({ pressed }) => [s.avatarActionBtn, pressed && { opacity: 0.7 }]}
              >
                <View style={s.avatarActionIconWrap}>
                  <Icon name="Camera" size={20} color={teal} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.avatarActionTitle}>Upload Photo</Text>
                  <Text style={s.avatarActionSub}>Choose from gallery or device files</Text>
                </View>
                <Icon name="ChevronRight" size={16} color="#8aa2a7" />
              </Pressable>

              <View style={s.cardDivider} />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Use Default Avatar"
                onPress={resetToDefaultAvatar}
                style={({ pressed }) => [s.avatarActionBtn, pressed && { opacity: 0.7 }]}
              >
                <View style={s.avatarActionIconWrap}>
                  <Icon name="User" size={20} color={teal} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.avatarActionTitle}>Use Default Avatar</Text>
                  <Text style={s.avatarActionSub}>Revert to clean stylish Bubble avatar</Text>
                </View>
                <Icon name="ChevronRight" size={16} color="#8aa2a7" />
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Settings Detail Modal (AI Mode, Help, About, Translation Prefs, Appearance, Privacy) */}
        <Modal
          visible={settingsModal !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setSettingsModal(null)}
        >
          <View style={s.modalOverlay}>
            <View style={[s.modalSheet, { width: w, maxHeight: '85%', paddingBottom: Math.max(26, inset.bottom) }]}>
              {/* Header */}
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>
                  {settingsModal === 'ai' && 'AI Processing Mode'}
                  {settingsModal === 'help' && 'Help & Support'}
                  {settingsModal === 'about' && 'About Bubble'}
                  {settingsModal === 'translation_prefs' && 'Translation Preferences'}
                  {settingsModal === 'appearance' && 'Appearance'}
                  {settingsModal === 'privacy' && 'Privacy & Data'}
                </Text>
                <Pressable onPress={() => setSettingsModal(null)} style={s.modalCloseBtn}>
                  <Text style={s.modalCloseText}>✕</Text>
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 16 }}>
                {/* 1. AI PROCESSING MODAL */}
                {settingsModal === 'ai' && (
                  <View style={{ gap: 10 }}>
                    <Text style={s.modalDescText}>
                      Choose how Bubble processes your translations.
                    </Text>

                    {/* Mode 1: Automatic */}
                    <Pressable
                      onPress={() => handleSelectAiMode('auto')}
                      style={({ pressed }) => [
                        s.optionCard,
                        aiMode === 'auto' && s.optionCardActive,
                        pressed && { opacity: 0.85 },
                      ]}
                    >
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={s.optionTitle}>Automatic</Text>
                          <View style={s.optionBadgeRecommended}>
                            <Text style={s.optionBadgeRecommendedText}>RECOMMENDED</Text>
                          </View>
                        </View>
                        <Text style={s.optionSubMinimal}>
                          Cloud AI with instant offline fallback
                        </Text>
                      </View>
                      <Icon name={aiMode === 'auto' ? 'RadioChecked' : 'RadioUnchecked'} size={22} color={teal} />
                    </Pressable>

                    {/* Mode 2: Online Only */}
                    <Pressable
                      onPress={() => handleSelectAiMode('online')}
                      style={({ pressed }) => [
                        s.optionCard,
                        aiMode === 'online' && s.optionCardActive,
                        pressed && { opacity: 0.85 },
                      ]}
                    >
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={s.optionTitle}>Online Only</Text>
                          <View style={s.optionBadgeTag}>
                            <Text style={s.optionBadgeTagText}>HIGH PRECISION</Text>
                          </View>
                        </View>
                        <Text style={s.optionSubMinimal}>
                          Full neural models for deepest context
                        </Text>
                      </View>
                      <Icon name={aiMode === 'online' ? 'RadioChecked' : 'RadioUnchecked'} size={22} color={teal} />
                    </Pressable>

                    {/* Mode 3: Offline Only */}
                    <Pressable
                      onPress={() => handleSelectAiMode('offline')}
                      style={({ pressed }) => [
                        s.optionCard,
                        aiMode === 'offline' && s.optionCardActive,
                        pressed && { opacity: 0.85 },
                      ]}
                    >
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={s.optionTitle}>Offline Only</Text>
                          <View style={s.optionBadgeTag}>
                            <Text style={s.optionBadgeTagText}>ZERO DATA</Text>
                          </View>
                        </View>
                        <Text style={s.optionSubMinimal}>
                          100% on-device, works in airplane mode
                        </Text>
                      </View>
                      <Icon name={aiMode === 'offline' ? 'RadioChecked' : 'RadioUnchecked'} size={22} color={teal} />
                    </Pressable>
                  </View>
                )}

                {/* 2. HELP & SUPPORT MODAL */}
                {settingsModal === 'help' && (
                  <View style={{ gap: 14 }}>
                    {/* Email Support Card */}
                    <View style={s.helpContactCard}>
                      <View style={s.helpContactHeader}>
                        <View style={s.helpIconWrap}>
                          <Icon name="Mail" size={20} color="#00796f" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={s.helpContactTitle}>Developer & Support Contact</Text>
                          <Text style={s.helpContactEmail}>naveenkumarat24@gmail.com</Text>
                        </View>
                      </View>

                      <Text style={s.helpContactDesc}>
                        Have questions, found a bug, or want to suggest new features or languages? Feel free to reach out directly.
                      </Text>

                      <Pressable
                        onPress={handleContactSupport}
                        style={({ pressed }) => [s.helpMailBtn, pressed && { opacity: 0.85 }]}
                      >
                        <Icon name="Mail" size={16} color="#ffffff" />
                        <Text style={s.helpMailBtnText}>Email naveenkumarat24@gmail.com</Text>
                      </Pressable>
                    </View>

                    {/* FAQs */}
                    <Text style={s.faqHeading}>FREQUENTLY ASKED QUESTIONS</Text>

                    <View style={s.faqItem}>
                      <Text style={s.faqQuestion}>How do offline languages work?</Text>
                      <Text style={s.faqAnswer}>
                        Open Offline Languages and choose Translation to download models for new sentences. Phrasebook contains saved travel expressions.
                      </Text>
                    </View>

                    <View style={s.faqItem}>
                      <Text style={s.faqQuestion}>How do I use Two-Way Conversation mode?</Text>
                      <Text style={s.faqAnswer}>
                        Open the Conversation tab. Hold your language microphone while speaking, and let the other person tap their language mic. Both speech bubbles update in real-time.
                      </Text>
                    </View>

                    <View style={s.faqItem}>
                      <Text style={s.faqQuestion}>Is mobile data required for basic travel?</Text>
                      <Text style={s.faqAnswer}>
                        Bubble includes 14 core built-in base languages that work completely offline without needing any cellular data or Wi-Fi connection.
                      </Text>
                    </View>
                  </View>
                )}

                {/* 3. ABOUT BUBBLE MODAL */}
                {settingsModal === 'about' && (
                  <View style={{ gap: 14 }}>
                    <View style={s.aboutHero}>
                      <View style={s.aboutLogoWrap}>
                        <Image
                          source={require('./assets/onboarding/bubble.webp')}
                          style={{ width: 64, height: 64 }}
                          resizeMode="contain"
                        />
                      </View>
                      <Text style={s.aboutAppName}>Bubble Translator</Text>
                      <Text style={s.aboutVersion}>Version 1.0.0 (Build 412)</Text>
                      <Text style={s.aboutAuthor}>Crafted by Naveen Kumar</Text>
                    </View>

                    <Text style={s.faqHeading}>CORE FEATURES OF V1.0</Text>

                    <View style={s.featureRow}>
                      <View style={s.featureIconBadge}>
                        <Icon name="Mic" size={18} color="#008e85" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.featureTitle}>Real-Time Voice Translation</Text>
                        <Text style={s.featureDesc}>Ultra-low latency speech interpreter powered by Firebase Live & Gemini audio models.</Text>
                      </View>
                    </View>

                    <View style={s.featureRow}>
                      <View style={s.featureIconBadge}>
                        <Icon name="Chat" size={18} color="#008e85" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.featureTitle}>Two-Way Conversation Mode</Text>
                        <Text style={s.featureDesc}>Intuitive dual-mic split interface for seamless face-to-face cross-language talks.</Text>
                      </View>
                    </View>

                    <View style={s.featureRow}>
                      <View style={s.featureIconBadge}>
                        <Icon name="BookOpen" size={18} color="#008e85" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.featureTitle}>Pocket Travel Phrasebook</Text>
                        <Text style={s.featureDesc}>Essential phrases across Basics, Travel, Food, Shopping, Hotel & Emergency.</Text>
                      </View>
                    </View>

                    <View style={s.featureRow}>
                      <View style={s.featureIconBadge}>
                        <Icon name="Package" size={18} color="#008e85" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.featureTitle}>100% Offline Capability</Text>
                        <Text style={s.featureDesc}>14 built-in base languages + downloadable offline packs stored in native device storage.</Text>
                      </View>
                    </View>

                    <View style={s.featureRow}>
                      <View style={s.featureIconBadge}>
                        <Icon name="Globe" size={18} color="#008e85" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.featureTitle}>195+ Countries & 70+ Languages</Text>
                        <Text style={s.featureDesc}>Complete world country directory and international dialects with authentic native scripts.</Text>
                      </View>
                    </View>

                    <Text style={s.aboutFooterNote}>© 2026 Bubble Translator. All rights reserved.</Text>
                  </View>
                )}

                {/* 4. TRANSLATION PREFERENCES MODAL */}
                {settingsModal === 'translation_prefs' && (
                  <View style={{ gap: 14 }}>
                    {/* Interactive Language Pair Card */}
                    <View style={s.langPairCard}>
                      <View style={s.langPairRow}>
                        {/* Native Language Pill Button */}
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Change Native Language"
                          onPress={() => openPickerFromSettings('native')}
                          style={({ pressed }) => [s.langPairPill, pressed && s.langPairPillPressed]}
                        >
                          <Text style={s.langPairFlag}>{userProfile.language?.flag || '🇺🇸'}</Text>
                          <Text style={s.langPairName} numberOfLines={1}>
                            {userProfile.language?.name || 'English'}
                          </Text>
                          <View style={s.langPairTagBadge}>
                            <Text style={s.langPairTagText}>Native</Text>
                          </View>
                          <View style={s.langPairTapHint}>
                            <Text style={s.langPairTapHintText}>Tap to change</Text>
                            <Icon name="ChevronDown" size={11} color="#008e85" />
                          </View>
                        </Pressable>

                        {/* Center Swap Button */}
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Swap languages"
                          onPress={handleSwapLanguages}
                          style={({ pressed }) => [s.langPairSwapBtn, pressed && { transform: [{ scale: 0.92 }] }]}
                        >
                          <LinearGradient
                            colors={['#2dd8c6', '#009d90', '#006d64']}
                            style={s.langPairSwapGradient}
                          >
                            <Icon name="Swap" size={20} color="#ffffff" />
                          </LinearGradient>
                        </Pressable>

                        {/* Target Language Pill Button */}
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Change Target Language"
                          onPress={() => openPickerFromSettings('target')}
                          style={({ pressed }) => [s.langPairPill, pressed && s.langPairPillPressed]}
                        >
                          <Text style={s.langPairFlag}>{userProfile.targetLanguage?.flag || '🇯🇵'}</Text>
                          <Text style={s.langPairName} numberOfLines={1}>
                            {userProfile.targetLanguage?.name || 'Japanese'}
                          </Text>
                          <View style={s.langPairTagBadge}>
                            <Text style={s.langPairTagText}>Translate To</Text>
                          </View>
                          <View style={s.langPairTapHint}>
                            <Text style={s.langPairTapHintText}>Tap to change</Text>
                            <Icon name="ChevronDown" size={11} color="#008e85" />
                          </View>
                        </Pressable>
                      </View>

                      <Text style={s.langPairSubHint}>
                        Tap either language to change it, or tap ⇄ to swap.
                      </Text>
                    </View>

                    {/* Preferences Toggles */}
                    <View style={s.card}>
                      {/* 1. Phonetic Transliteration */}
                      <View style={s.prefRow}>
                        <View style={s.prefIconBadge}>
                          <Icon name="BookOpen" size={17} color="#008e85" />
                        </View>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <Text style={s.settingsTitle}>Phonetic Transliteration</Text>
                          <Text style={s.settingsSub}>Display Romaji & Latin guides under foreign scripts</Text>
                        </View>
                        <Switch
                          value={showPhonetics}
                          onValueChange={async (v) => {
                            setShowPhonetics(v);
                            try { await AsyncStorage.setItem('@bubble_show_phonetics', String(v)); } catch (e) {}
                          }}
                          trackColor={{ false: '#cde4e0', true: '#008e85' }}
                          thumbColor="#ffffff"
                        />
                      </View>

                      <View style={s.cardDivider} />

                      {/* 2. Instant Speech Playback */}
                      <View style={s.prefRow}>
                        <View style={s.prefIconBadge}>
                          <Icon name="Mic" size={17} color="#008e85" />
                        </View>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <Text style={s.settingsTitle}>Instant Speech Playback</Text>
                          <Text style={s.settingsSub}>Vocalize translated phrases automatically</Text>
                        </View>
                        <Switch
                          value={autoSpeak}
                          onValueChange={async (v) => {
                            setAutoSpeak(v);
                            try { await AsyncStorage.setItem('@bubble_auto_speak', String(v)); } catch (e) {}
                          }}
                          trackColor={{ false: '#cde4e0', true: '#008e85' }}
                          thumbColor="#ffffff"
                        />
                      </View>

                      <View style={s.cardDivider} />

                      {/* 3. Travel Slang & Nuance */}
                      <View style={s.prefRow}>
                        <View style={s.prefIconBadge}>
                          <Icon name="Zap" size={17} color="#008e85" />
                        </View>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <Text style={s.settingsTitle}>Travel Slang & Nuance</Text>
                          <Text style={s.settingsSub}>Adapt phrasing to natural everyday local idioms</Text>
                        </View>
                        <Switch
                          value={colloquial}
                          onValueChange={async (v) => {
                            setColloquial(v);
                            try { await AsyncStorage.setItem('@bubble_colloquial', String(v)); } catch (e) {}
                          }}
                          trackColor={{ false: '#cde4e0', true: '#008e85' }}
                          thumbColor="#ffffff"
                        />
                      </View>

                      <View style={s.cardDivider} />

                      {/* 4. Save to Travel History */}
                      <View style={s.prefRow}>
                        <View style={s.prefIconBadge}>
                          <Icon name="Clock" size={17} color="#008e85" />
                        </View>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <Text style={s.settingsTitle}>Save to Travel History</Text>
                          <Text style={s.settingsSub}>Bookmark phrases locally for instant offline recall</Text>
                        </View>
                        <Switch
                          value={saveHistory}
                          onValueChange={async (v) => {
                            setSaveHistory(v);
                            try { await AsyncStorage.setItem('@bubble_save_history', String(v)); } catch (e) {}
                          }}
                          trackColor={{ false: '#cde4e0', true: '#008e85' }}
                          thumbColor="#ffffff"
                        />
                      </View>
                    </View>
                  </View>
                )}

                {/* 5. APPEARANCE MODAL */}
                {settingsModal === 'appearance' && (
                  <View style={{ gap: 10 }}>
                    <Text style={s.modalDescText}>
                      Customize the visual theme and styling of Bubble.
                    </Text>

                    {/* 1. System Default (Active) */}
                    <View style={[s.optionCard, s.optionCardActive]}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={s.optionTitle}>System Default</Text>
                          <View style={s.optionBadgeRecommended}>
                            <Text style={s.optionBadgeRecommendedText}>CURRENT</Text>
                          </View>
                        </View>
                        <Text style={s.optionSub}>
                          Automatically synchronizes with your device's light or dark mode settings.
                        </Text>
                      </View>
                      <Icon name="Check" size={20} color={teal} />
                    </View>

                    {/* 2. Dark Mode (Upcoming) */}
                    <View style={[s.optionCard, { opacity: 0.7 }]}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={s.optionTitle}>Dark Mode</Text>
                          <View style={s.optionBadgeUpcoming}>
                            <Text style={s.optionBadgeUpcomingText}>UPCOMING IN V1.1</Text>
                          </View>
                        </View>
                        <Text style={s.optionSub}>
                          Deep ink and OLED black theme designed for low-light environments.
                        </Text>
                      </View>
                    </View>

                    {/* 3. Light Mode (Upcoming) */}
                    <View style={[s.optionCard, { opacity: 0.7 }]}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={s.optionTitle}>Light Mode</Text>
                          <View style={s.optionBadgeUpcoming}>
                            <Text style={s.optionBadgeUpcomingText}>UPCOMING IN V1.1</Text>
                          </View>
                        </View>
                        <Text style={s.optionSub}>
                          Vibrant teal and soft mint palette with high daylight visibility.
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* 6. PRIVACY & DATA MODAL */}
                {settingsModal === 'privacy' && (
                  <View style={{ gap: 14 }}>
                    <View style={s.privacyHeroCard}>
                      <View style={s.privacyHeroHeader}>
                        <Icon name="Shield" size={24} color="#00796f" />
                        <Text style={s.privacyHeroTitle}>Your Privacy Is Sacred</Text>
                      </View>
                      <Text style={s.privacyHeroDesc}>
                        Bubble is built from the ground up to respect your confidentiality. We believe conversations should stay between the people having them.
                      </Text>
                    </View>

                    <View style={s.privacyItem}>
                      <View style={s.privacyIconBadge}>
                        <Icon name="Shield" size={17} color="#00796f" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.privacyItemTitle}>Zero Audio Retention</Text>
                        <Text style={s.privacyItemDesc}>
                          Your microphone audio is streamed strictly in memory for live translation and immediately cleared. No recordings are saved, stored, or reviewed.
                        </Text>
                      </View>
                    </View>

                    <View style={s.privacyItem}>
                      <View style={s.privacyIconBadge}>
                        <Icon name="Lock" size={17} color="#00796f" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.privacyItemTitle}>Zero Remote Tracking</Text>
                        <Text style={s.privacyItemDesc}>
                          Bubble does not contain advertising trackers, analytical cookies, or behavioral profiling tools.
                        </Text>
                      </View>
                    </View>

                    <View style={s.privacyItem}>
                      <View style={s.privacyIconBadge}>
                        <Icon name="Database" size={17} color="#00796f" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.privacyItemTitle}>100% On-Device Data Storage</Text>
                        <Text style={s.privacyItemDesc}>
                          Your profile preferences, offline language packs, and translation bookmarks reside exclusively inside your phone's native storage.
                        </Text>
                      </View>
                    </View>

                    {/* Clear Cache Action */}
                    <Pressable
                      onPress={handleClearCache}
                      style={({ pressed }) => [s.clearCacheBtn, pressed && { opacity: 0.8 }]}
                    >
                      <Icon name="Trash" size={16} color="#d9383a" />
                      <Text style={s.clearCacheBtnText}>Clear Local Cache & History</Text>
                    </Pressable>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Web Info Dialog Fallback */}
        {Boolean(dialogInfo) && (
          <Modal transparent visible animationType="fade" onRequestClose={() => setDialogInfo(null)}>
            <View style={s.modalOverlay}>
              <View style={[s.dialogCard, { width: Math.min(w * 0.86, 340) }]}>
                <Text style={s.dialogTitle}>{dialogInfo.title}</Text>
                <Text style={s.dialogMessage}>{dialogInfo.message}</Text>
                <Pressable onPress={() => setDialogInfo(null)} style={s.dialogOkBtn}>
                  <Text style={s.dialogOkText}>OK</Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        )}
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', backgroundColor: '#d9eeee' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  topBarTitle: { fontWeight: '800', color: ink, letterSpacing: -0.5 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  contentScroll: { paddingHorizontal: 16, paddingBottom: 30, gap: 14 },

  // Hero Illustration with centered overlapping avatar
  heroContainer: { position: 'relative', alignItems: 'center', marginBottom: 8 },
  fujiBg: { width: '100%', borderRadius: 24 },
  avatarCenterWrap: {
    position: 'absolute',
    bottom: -46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    position: 'relative',
    borderWidth: 4,
    borderColor: '#ffffff',
    backgroundColor: '#ffffff',
    shadowColor: '#0a3d38',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 6,
  },
  editPencilBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#007b71',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#ffffff',
    shadowColor: '#004a44',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#007b71',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#ffffff',
  },

  userInfoWrap: { alignItems: 'center', marginTop: 42, marginBottom: 8, gap: 4 },
  userName: { fontWeight: '800', color: ink, letterSpacing: -0.6 },
  userEmail: { color: muted, fontWeight: '500' },

  // Card Styles
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#e1f2ef',
    shadowColor: '#0a3d38',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  cardRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardRowLabel: { fontSize: 14.5, fontWeight: '600', color: ink },
  cardRowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardRowValue: { fontSize: 14, fontWeight: '500', color: '#45676d' },
  cardDivider: { height: 1, backgroundColor: '#eff7f5' },

  // Form Styles (Screen 2)
  formGroup: { gap: 6, marginVertical: 4 },
  formLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 2 },
  formLabel: { fontSize: 13.5, fontWeight: '700', color: ink },
  formInput: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#d2ebe5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14.5,
    fontWeight: '600',
    color: ink,
  },
  formDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#d2ebe5',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  formDropdownText: { fontSize: 14.5, fontWeight: '600', color: ink },
  saveBtn: {
    backgroundColor: '#006d64',
    paddingVertical: 15,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 20,
    shadowColor: '#006d64',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: { color: 'white', fontWeight: '800', fontSize: 15 },

  // Settings Rows (Screen 3)
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  settingsLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  settingsTitle: { fontSize: 14, fontWeight: '700', color: ink },
  settingsSub: { fontSize: 11.5, fontWeight: '500', color: muted, marginTop: 1 },
  settingsValText: { fontSize: 13.5, fontWeight: '500', color: '#55767c' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(10,35,38,0.42)', alignItems: 'center', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 12,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: ink },
  modalCloseBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#edf7f5', alignItems: 'center', justifyContent: 'center' },
  modalCloseText: { fontSize: 13, fontWeight: '800', color: muted },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderColor: '#ebf4f1',
  },
  pickerItemText: { fontSize: 14.5, fontWeight: '600', color: ink },

  dialogCard: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 20,
    gap: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
  },
  dialogTitle: { fontSize: 17, fontWeight: '800', color: ink, textAlign: 'center' },
  dialogMessage: { fontSize: 13.5, color: muted, textAlign: 'center', lineHeight: 20 },
  dialogOkBtn: { backgroundColor: teal, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 16, marginTop: 4 },
  dialogOkText: { color: 'white', fontWeight: '700', fontSize: 13.5 },

  // Avatar Actions
  avatarActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
  },
  avatarActionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#e6f7f4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarActionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: ink,
  },
  avatarActionSub: {
    fontSize: 12,
    fontWeight: '500',
    color: muted,
    marginTop: 2,
  },

  modalSearchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eef7f5',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    marginBottom: 8,
    gap: 8,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: ink,
    padding: 0,
  },
  modalSearchClear: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#d5ebe6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSearchClearText: {
    fontSize: 11,
    fontWeight: '800',
    color: muted,
  },
  pickerItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  pickerFlag: {
    fontSize: 22,
  },
  pickerItemSub: {
    fontSize: 12,
    color: muted,
    marginTop: 2,
    fontWeight: '500',
  },
  pickerEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  pickerEmptyText: {
    fontSize: 14,
    color: muted,
    fontWeight: '600',
  },

  // Offline Screen Styles
  offlineStorageCard: {
    borderRadius: 22,
    padding: 18,
    shadowColor: '#005b53',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  offlineStorageTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  offlineStorageBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineStorageTag: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  offlineStorageTagText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#006c64',
  },
  offlineStorageAmount: {
    fontSize: 20,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.4,
  },
  offlineStorageSub: {
    fontSize: 12.5,
    color: '#e4f7f4',
    marginTop: 4,
    lineHeight: 18,
    fontWeight: '500',
  },
  offlineStatsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  offlineStatPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  offlineStatPillText: {
    fontSize: 11.5,
    color: '#ffffff',
    fontWeight: '700',
  },
  offlineSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  offlineSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4d7077',
    letterSpacing: 0.8,
  },
  offlinePackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  offlinePackLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  offlinePackFlag: {
    fontSize: 22,
  },
  offlinePackName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: ink,
  },
  offlinePackNative: {
    fontSize: 12,
    color: muted,
    fontWeight: '500',
    marginTop: 1,
  },
  offlinePackMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  offlinePackSizeBadge: {
    backgroundColor: '#eef8f6',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  offlinePackSizeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#00796f',
  },
  offlineCuratedBadge: {
    backgroundColor: '#fff3e0',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  offlineCuratedText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#b26a00',
  },
  offlineDownloadBtn: {
    backgroundColor: '#007b71',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  offlineDownloadBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  offlineDownloadingBtn: {
    backgroundColor: '#d1ebe6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  offlineDownloadingText: {
    color: '#006d64',
    fontSize: 11.5,
    fontWeight: '700',
  },
  offlineDeleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#fdeeed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineEmptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#e1f2ef',
  },
  offlineEmptyText: {
    fontSize: 13,
    color: muted,
    textAlign: 'center',
    lineHeight: 18,
    fontWeight: '500',
  },
  offlineBuiltinBadge: {
    backgroundColor: '#e2f7ed',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  offlineBuiltinText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0d8050',
  },

  // Settings Modals Styles
  modalDescText: {
    fontSize: 13,
    color: muted,
    lineHeight: 18,
    fontWeight: '500',
    marginBottom: 4,
  },
  optionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#e2f2ef',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  optionCardActive: {
    borderColor: teal,
    backgroundColor: '#f0faf8',
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: ink,
  },
  optionSub: {
    fontSize: 12,
    color: muted,
    lineHeight: 17,
    fontWeight: '500',
  },
  optionSubMinimal: {
    fontSize: 12.5,
    color: '#62807e',
    fontWeight: '500',
    lineHeight: 17,
  },
  optionBadgeRecommended: {
    backgroundColor: '#d8f6f2',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  optionBadgeRecommendedText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#00796f',
  },
  optionBadgeTag: {
    backgroundColor: '#edf5f4',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  optionBadgeTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#55797f',
  },
  optionBadgeUpcoming: {
    backgroundColor: '#fff3e0',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  optionBadgeUpcomingText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#b26a00',
  },

  helpContactCard: {
    backgroundColor: '#f0faf8',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#d0ede7',
    gap: 10,
  },
  helpContactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  helpIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#005850',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  helpContactTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: ink,
  },
  helpContactEmail: {
    fontSize: 13,
    fontWeight: '700',
    color: '#00796f',
    marginTop: 2,
  },
  helpContactDesc: {
    fontSize: 12.5,
    color: '#4d7077',
    lineHeight: 18,
    fontWeight: '500',
  },
  helpMailBtn: {
    backgroundColor: '#007b71',
    paddingVertical: 11,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007b71',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  helpMailBtnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13,
  },
  faqHeading: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#57787f',
    letterSpacing: 0.8,
    marginTop: 4,
  },
  faqItem: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#eef6f4',
    gap: 4,
  },
  faqQuestion: {
    fontSize: 13.5,
    fontWeight: '700',
    color: ink,
  },
  faqAnswer: {
    fontSize: 12.5,
    color: muted,
    lineHeight: 18,
    fontWeight: '500',
  },

  aboutHero: {
    alignItems: 'center',
    paddingVertical: 10,
    gap: 4,
  },
  aboutLogoWrap: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2edea',
    shadowColor: '#003a35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 6,
  },
  aboutAppName: {
    fontSize: 20,
    fontWeight: '900',
    color: ink,
    letterSpacing: -0.5,
  },
  aboutVersion: {
    fontSize: 13,
    fontWeight: '700',
    color: teal,
  },
  aboutAuthor: {
    fontSize: 12.5,
    fontWeight: '600',
    color: muted,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#edf6f4',
  },
  featureIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#e6f6f3',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  featureTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: ink,
  },
  featureDesc: {
    fontSize: 12,
    color: muted,
    lineHeight: 17,
    marginTop: 2,
    fontWeight: '500',
  },
  aboutFooterNote: {
    fontSize: 11.5,
    color: '#88a3a9',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },

  // Interactive Language Pair Selector Styles
  langPairCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2edea',
    shadowColor: '#002f2a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 10,
  },
  langPairRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  langPairPill: {
    flex: 1,
    backgroundColor: '#f2faf8',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#d2ece6',
    gap: 3,
  },
  langPairPillPressed: {
    backgroundColor: '#e6f5f2',
    borderColor: teal,
    transform: [{ scale: 0.98 }],
  },
  langPairFlag: {
    fontSize: 26,
  },
  langPairName: {
    fontSize: 14,
    fontWeight: '800',
    color: ink,
    textAlign: 'center',
  },
  langPairTagBadge: {
    backgroundColor: '#d8f2ec',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  langPairTagText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#00796f',
    letterSpacing: 0.3,
  },
  langPairTapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  langPairTapHintText: {
    fontSize: 10.5,
    color: '#008e85',
    fontWeight: '600',
  },
  langPairSwapBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00655c',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  langPairSwapGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langPairSubHint: {
    fontSize: 11.5,
    color: '#7b9896',
    fontWeight: '500',
    textAlign: 'center',
  },

  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  prefIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#e6f6f3',
    alignItems: 'center',
    justifyContent: 'center',
  },

  privacyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#eef6f4',
  },
  privacyIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#e6f6f3',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  privacyItemTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: ink,
  },
  privacyItemDesc: {
    fontSize: 12,
    color: muted,
    lineHeight: 17,
    marginTop: 2,
    fontWeight: '500',
  },

  privacyHeroCard: {
    backgroundColor: '#eaf7f4',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cbece4',
    gap: 6,
  },
  privacyHeroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  privacyHeroTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: ink,
  },
  privacyHeroDesc: {
    fontSize: 12.5,
    color: '#486e75',
    lineHeight: 18,
    fontWeight: '500',
  },
  clearCacheBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fdeeed',
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 6,
  },
  clearCacheBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#d9383a',
  },
});
