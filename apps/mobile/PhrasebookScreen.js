import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  ScrollView,
  TextInput,
  StyleSheet,
  StatusBar,
  Platform,
  Animated,
  useWindowDimensions,
  Modal,
  BackHandler,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import Svg, { Path, Rect } from 'react-native-svg';
import { LIVE_LANGUAGES } from './liveLanguages';
import { PHRASE_CATEGORIES, PHRASEBOOK_DATA, getPhraseText } from './phrasebookData';
import {
  isBuiltinLanguage,
  getDownloadedLanguageCodes,
  isLanguageAvailableOffline,
  loadLanguagePack,
  saveDownloadedLanguagePack,
  deleteDownloadedLanguagePack,
  getStorageUsage,
} from './phrasebookStorage';
import { downloadLanguagePack, getPackEstimatedSize } from './phrasebookPacks';

const ink = '#112d33';
const teal = '#008b80';
const muted = '#65868c';

const navIcons = {
  Translate: 'M3 10.5 12 3l9 7.5v9.5a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z',
  Conversation: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10Z',
  Phrases: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-2H2V3ZM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-2h7V3Z',
  Profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
};

function NavIcon({ name, size = 20, color = teal }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={navIcons[name] || navIcons.Phrases}
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// 3D Spherical Swap Button
function ThreeDSwapButton({ onPress, size = 40, rotation }) {
  const pressAnim = useState(() => new Animated.Value(1))[0];

  const handlePressIn = () => {
    Animated.spring(pressAnim, { toValue: 0.9, useNativeDriver: Platform.OS !== 'web', speed: 30 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(pressAnim, { toValue: 1, useNativeDriver: Platform.OS !== 'web', speed: 25 }).start();
  };

  const iconSize = Math.round(size * 0.48);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Swap phrasebook languages"
      hitSlop={Math.max(0, Math.ceil((48 - size) / 2))}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={{ alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View style={{ transform: [{ scale: pressAnim }] }}>
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            shadowColor: '#005f56',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.35,
            shadowRadius: 8,
            elevation: 6,
            overflow: 'hidden',
            backgroundColor: '#008b80',
          }}
        >
          <LinearGradient
            colors={['#5bf8dc', '#22d3b6', '#00a392', '#006e64', '#00433c']}
            start={{ x: 0.1, y: 0.05 }}
            end={{ x: 0.9, y: 0.95 }}
            style={StyleSheet.absoluteFill}
          />
          {/* Top specular highlight pill */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: Math.round(size * 0.07),
              left: Math.round(size * 0.15),
              width: Math.round(size * 0.54),
              height: Math.round(size * 0.26),
              borderRadius: Math.round(size * 0.26) / 2,
              transform: [{ rotate: '-18deg' }],
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.75)', 'rgba(255, 255, 255, 0.06)']}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </View>
          {/* Bottom rim bounce light */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              bottom: 1,
              left: Math.round(size * 0.15),
              width: Math.round(size * 0.7),
              height: Math.round(size * 0.22),
              borderRadius: Math.round(size * 0.22) / 2,
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={['rgba(90, 250, 225, 0)', 'rgba(90, 250, 225, 0.45)']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </View>
          {/* Swap arrows */}
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={{ transform: [{ rotate: rotation }] }}>
              <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M19 8H5M5 8l3.5-3.5M5 8l3.5 3.5 M5 16h14m0 0l-3.5-3.5M19 16l-3.5 3.5"
                  stroke="rgba(0, 48, 42, 0.42)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(0, 1)"
                />
                <Path
                  d="M19 8H5M5 8l3.5-3.5M5 8l3.5 3.5 M5 16h14m0 0l-3.5-3.5M19 16l-3.5 3.5"
                  stroke="#ffffff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </Animated.View>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default function PhrasebookScreen({
  source,
  target,
  onUpdateSource,
  onUpdateTarget,
  onBack,
  onTabPress,
  scale = 1.0,
}) {
  const inset = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Platform.OS === 'web' ? Math.min(432, width) : width;

  const [activeCategory, setActiveCategory] = useState('Basics');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const [pickerType, setPickerType] = useState(null); // 'source' | 'target' | null
  const [languageSearch, setLanguageSearch] = useState('');
  const [swapped, setSwapped] = useState(false);

  // Storage & Download state
  const [downloadedCodes, setDownloadedCodes] = useState([]);
  const [activePacks, setActivePacks] = useState({});
  const [downloadingCode, setDownloadingCode] = useState(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [storageModalVisible, setStorageModalVisible] = useState(false);
  const [storageInfo, setStorageInfo] = useState({ bytes: 0, formatted: '0 KB', count: 0 });

  const swapAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Refresh storage info and load downloaded packs into memory
  const refreshStorage = async () => {
    try {
      const codes = await getDownloadedLanguageCodes();
      setDownloadedCodes(codes);
      const usage = await getStorageUsage(codes);
      setStorageInfo(usage);

      // Load packs into memory and sanitize any dummy placeholders
      for (const code of codes) {
        const packData = await loadLanguagePack(code);
        if (packData) {
          setActivePacks(prev => ({ ...prev, [code]: packData }));
        }
      }
    } catch (err) {
      console.warn('Failed to refresh storage', err);
    }
  };

  useEffect(() => {
    refreshStorage();
  }, []);

  // When source or target changes, ensure their packs are loaded if already downloaded
  useEffect(() => {
    const srcBase = (source?.code === 'cmn' ? 'zh' : (source?.code || '')).split('-')[0].toLowerCase();
    const tgtBase = (target?.code === 'cmn' ? 'zh' : (target?.code || '')).split('-')[0].toLowerCase();

    if (!isBuiltinLanguage(srcBase) && downloadedCodes.includes(srcBase)) {
      loadLanguagePack(srcBase).then(pack => {
        if (pack) setActivePacks(prev => ({ ...prev, [srcBase]: pack }));
      });
    }

    if (!isBuiltinLanguage(tgtBase) && downloadedCodes.includes(tgtBase)) {
      loadLanguagePack(tgtBase).then(pack => {
        if (pack) setActivePacks(prev => ({ ...prev, [tgtBase]: pack }));
      });
    }
  }, [source, target, downloadedCodes]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      Speech.stop().catch(() => {});
    };
  }, []);

  // Handle hardware back on Android
  useEffect(() => {
    const onBackPress = () => {
      if (storageModalVisible) {
        setStorageModalVisible(false);
        return true;
      }
      if (pickerType) {
        setPickerType(null);
        return true;
      }
      if (searchOpen) {
        setSearchOpen(false);
        setSearchQuery('');
        return true;
      }
      if (onBack) {
        onBack();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [onBack, searchOpen, pickerType, storageModalVisible]);

  // Handle Swap
  const handleSwap = () => {
    Animated.spring(swapAnim, {
      toValue: swapped ? 0 : 1,
      friction: 5,
      tension: 90,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
    setSwapped(!swapped);

    const prevSrc = source;
    const prevTgt = target;
    if (onUpdateSource) onUpdateSource(prevTgt);
    if (onUpdateTarget) onUpdateTarget(prevSrc);
  };

  const swapRotation = swapAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  // Download pack on demand
  const handleDownloadPack = async (langCode) => {
    const base = (langCode === 'cmn' ? 'zh' : (langCode || '')).split('-')[0].toLowerCase();
    if (downloadingCode) return;

    setDownloadingCode(base);
    setDownloadProgress(10);

    try {
      const pack = await downloadLanguagePack(base, p => setDownloadProgress(p));
      await saveDownloadedLanguagePack(base, pack);
      setActivePacks(prev => ({ ...prev, [base]: pack }));
      await refreshStorage();
    } catch (err) {
      console.warn('Failed to download pack', err);
    } finally {
      setDownloadingCode(null);
      setDownloadProgress(0);
    }
  };

  // Delete downloaded pack to free space
  const handleDeletePack = async (langCode) => {
    const base = (langCode === 'cmn' ? 'zh' : (langCode || '')).split('-')[0].toLowerCase();
    await deleteDownloadedLanguagePack(base);
    setActivePacks(prev => {
      const next = { ...prev };
      delete next[base];
      return next;
    });
    await refreshStorage();
  };

  // Active target pack resolution
  const targetBase = (target.code === 'cmn' ? 'zh' : (target.code || '')).split('-')[0].toLowerCase();
  const sourceBase = (source.code === 'cmn' ? 'zh' : (source.code || '')).split('-')[0].toLowerCase();
  const targetPack = activePacks[targetBase] || null;
  const sourcePack = activePacks[sourceBase] || null;

  const isTargetBuiltin = isBuiltinLanguage(target.code);
  const isTargetDownloaded = downloadedCodes.includes(targetBase);
  const isTargetAvailable = isTargetBuiltin || isTargetDownloaded;
  const isDownloadingTarget = downloadingCode === targetBase;

  // Audio playback handler
  const playPhrase = async (phrase) => {
    if (!isTargetAvailable) {
      handleDownloadPack(target.code);
      return;
    }

    const textToSpeak = getPhraseText(phrase, target.code, targetPack);
    if (!textToSpeak) return;

    if (playingId === phrase.id) {
      Speech.stop().catch(() => {});
      setPlayingId(null);
      return;
    }

    try {
      await Speech.stop();
      setPlayingId(phrase.id);

      // Start subtle pulse animation while speaking
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 250, useNativeDriver: Platform.OS !== 'web' }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 250, useNativeDriver: Platform.OS !== 'web' }),
        ])
      ).start();

      await Speech.speak(textToSpeak, {
        language: target.code,
        rate: 0.92,
        pitch: 1.0,
        onDone: () => {
          setPlayingId(null);
          pulseAnim.setValue(1);
        },
        onError: () => {
          setPlayingId(null);
          pulseAnim.setValue(1);
        },
      });
    } catch {
      setPlayingId(null);
      pulseAnim.setValue(1);
    }
  };

  // Filter phrases by category and search query
  const rawPhrases = useMemo(() => PHRASEBOOK_DATA.filter(item => {
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const srcText = getPhraseText(item, source.code, sourcePack).toLowerCase();
      const tgtText = getPhraseText(item, target.code, targetPack).toLowerCase();
      return srcText.includes(q) || tgtText.includes(q);
    }
    return item.category === activeCategory;
  }), [searchQuery, activeCategory, source.code, target.code, sourcePack, targetPack]);

  const categoryName = searchQuery.trim() ? 'Search results' : `${activeCategory} phrases`;
  const countText = `${rawPhrases.length} phrase${rawPhrases.length === 1 ? '' : 's'}`;

  const tabs = ['Translate', 'Conversation', 'Phrases', 'Profile'];

  return (
    <View style={styles.outer}>
      <LinearGradient colors={['#e3f8f7', '#f4fcfb', '#caf2f0']} style={{ width: w, flex: 1, paddingTop: inset.top }}>
        <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

        {/* Top Header */}
        <View style={[styles.headerContainer, { paddingHorizontal: Math.round(18 * scale) }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { fontSize: Math.round(28 * scale) }]}>Phrasebook</Text>
            <Text style={[styles.subtitle, { fontSize: Math.round(13.5 * scale) }]}>
              Essential phrases for everyday conversations.
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {/* Storage Manager Pill Button */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Manage phrase storage"
              onPress={() => setStorageModalVisible(true)}
              style={({ pressed }) => [
                styles.storageHeaderBtn,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"
                  stroke={teal}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <Path d="M17 21v-8H7v8M7 3v5h8" stroke={teal} strokeWidth="2" />
              </Svg>
              <Text style={styles.storageHeaderBtnText}>
                {storageInfo.count > 0 ? `${storageInfo.count} packs (${storageInfo.formatted})` : 'Offline'}
              </Text>
            </Pressable>

            {/* Search Toggle Icon */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Search phrases"
              onPress={() => {
                setSearchOpen(!searchOpen);
                if (searchOpen) setSearchQuery('');
              }}
              style={({ pressed }) => [
                styles.searchButton,
                searchOpen && styles.searchButtonActive,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M21 21l-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z"
                  stroke={searchOpen ? '#ffffff' : teal}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </Pressable>
          </View>
        </View>

        {/* Collapsible Search Input Bar */}
        {searchOpen && (
          <View style={[styles.searchBarWrapper, { paddingHorizontal: Math.round(18 * scale) }]}>
            <View style={styles.searchBar}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                <Path
                  d="M21 21l-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z"
                  stroke="#7fa49d"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <TextInput
                placeholder="Search phrase in English or translated..."
                placeholderTextColor="#7fa49d"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
                style={styles.searchInput}
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery('')} hitSlop={10} style={styles.clearSearchBtn}>
                  <Text style={styles.clearSearchText}>✕</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* Language Selector Card */}
        <View style={[styles.langCardWrapper, { paddingHorizontal: Math.round(18 * scale) }]}>
          <View style={styles.langCard}>
            {/* Source Language Pill */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Source language, ${source.name}`}
              onPress={() => {
                setLanguageSearch('');
                setPickerType('source');
              }}
              style={({ pressed }) => [styles.langPill, pressed && styles.langPillPressed]}
            >
              <Text style={styles.langFlag}>{source.flag}</Text>
              <Text numberOfLines={1} style={styles.langName}>{source.name}</Text>
              <Text style={styles.langChevron}>⌄</Text>
            </Pressable>

            {/* 3D Swap Button */}
            <ThreeDSwapButton
              onPress={handleSwap}
              size={Math.round(40 * scale)}
              rotation={swapRotation}
            />

            {/* Target Language Pill */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Target language, ${target.name}`}
              onPress={() => {
                setLanguageSearch('');
                setPickerType('target');
              }}
              style={({ pressed }) => [styles.langPill, pressed && styles.langPillPressed]}
            >
              <Text style={styles.langFlag}>{target.flag}</Text>
              <Text numberOfLines={1} style={styles.langName}>{target.name}</Text>
              <Text style={styles.langChevron}>⌄</Text>
            </Pressable>
          </View>
        </View>

        {/* Dynamic Download Banner (Shown if language is not built-in and not downloaded) */}
        {!isTargetAvailable && (
          <View style={[styles.downloadBannerWrapper, { paddingHorizontal: Math.round(18 * scale) }]}>
            <View style={styles.downloadBanner}>
              <View style={styles.downloadBannerLeft}>
                <View style={styles.downloadBannerIconWrap}>
                  <Text style={{ fontSize: 20 }}>⬇️</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.downloadBannerTitle}>
                    {isDownloadingTarget ? `Downloading ${target.name}...` : `Download ${target.name} Pack`}
                  </Text>
                  <Text style={styles.downloadBannerSubtitle}>
                    {isDownloadingTarget
                      ? `${downloadProgress}% completed`
                      : `Offline pack · 99 phrases · ${getPackEstimatedSize()}`}
                  </Text>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                disabled={isDownloadingTarget}
                onPress={() => handleDownloadPack(target.code)}
                style={({ pressed }) => [
                  styles.downloadBannerBtn,
                  isDownloadingTarget && { opacity: 0.6 },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={styles.downloadBannerBtnText}>
                  {isDownloadingTarget ? `${downloadProgress}%` : 'Download'}
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Downloaded Pack Status (Shown when target is an installed offline pack) */}
        {!isTargetBuiltin && isTargetDownloaded && (
          <View style={[styles.installedBadgeWrapper, { paddingHorizontal: Math.round(18 * scale) }]}>
            <View style={styles.installedBadge}>
              <Text style={styles.installedBadgeText}>
                ✓ {target.name} offline pack ready ({getPackEstimatedSize()})
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete pack to free space"
                onPress={() => handleDeletePack(target.code)}
                hitSlop={6}
                style={styles.deletePackBtn}
              >
                <Text style={styles.deletePackBtnText}>Remove</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Categories Horizontal Scroll Bar */}
        <View style={styles.categoriesContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.categoriesScroll, { paddingHorizontal: Math.round(18 * scale) }]}
          >
            {PHRASE_CATEGORIES.map(cat => {
              const isActive = !searchQuery.trim() && activeCategory === cat.name;
              return (
                <Pressable
                  key={cat.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${cat.name} category`}
                  onPress={() => {
                    setSearchQuery('');
                    setActiveCategory(cat.name);
                  }}
                  style={({ pressed }) => [
                    styles.categoryPill,
                    isActive ? styles.categoryPillActive : styles.categoryPillInactive,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={[styles.categoryText, isActive ? styles.categoryTextActive : styles.categoryTextInactive]}>
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Category Subheader / Count */}
        <View style={[styles.subHeaderRow, { paddingHorizontal: Math.round(18 * scale) }]}>
          <Text style={styles.categoryTitle}>{categoryName}</Text>
          <Text style={styles.phraseCount}>{countText}</Text>
        </View>

        {/* Scrollable Phrase Cards */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.cardsList,
            { paddingHorizontal: Math.round(18 * scale), paddingBottom: Math.round(24 * scale) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {rawPhrases.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyTitle}>No matching phrases</Text>
              <Text style={styles.emptySub}>Try searching for another word or select a category above.</Text>
            </View>
          ) : (
            rawPhrases.map(phrase => {
              const srcText = getPhraseText(phrase, source.code, sourcePack);
              const isReady = isTargetAvailable;
              const tgtText = isReady
                ? getPhraseText(phrase, target.code, targetPack)
                : `Download ${target.name} pack to unlock`;
              const isPlaying = playingId === phrase.id;

              return (
                <View key={phrase.id} style={styles.phraseCard}>
                  {/* Left Column: Original and Translated text */}
                  <View style={styles.textColumn}>
                    <Text style={styles.originalText}>{srcText}</Text>
                    <Text style={[styles.translatedText, !isReady && styles.translatedTextPending]}>
                      {tgtText}
                    </Text>
                  </View>

                  {/* Right Column: Audio Playback / Download Button */}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={isReady ? `Pronounce ${tgtText}` : `Download ${target.name} pack`}
                    onPress={() => playPhrase(phrase)}
                    hitSlop={8}
                    style={({ pressed }) => [
                      styles.audioButton,
                      !isReady && styles.audioButtonPending,
                      isPlaying && styles.audioButtonPlaying,
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <Animated.View style={{ transform: [{ scale: isPlaying ? pulseAnim : 1 }] }}>
                      {isReady ? (
                        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                          <Path
                            d="M11 5L6 9H2v6h4l5 4V5z"
                            stroke={isPlaying ? '#ffffff' : teal}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          />
                          <Path
                            d="M15.54 8.46a5 5 0 0 1 0 7.07"
                            stroke={isPlaying ? '#ffffff' : teal}
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          <Path
                            d="M19.07 4.93a10 10 0 0 1 0 14.14"
                            stroke={isPlaying ? '#ffffff' : teal}
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </Svg>
                      ) : (
                        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                          <Path
                            d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"
                            stroke="#8faea7"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </Svg>
                      )}
                    </Animated.View>
                  </Pressable>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* Existing Bubble Bottom Navigation Bar */}
        <View style={[styles.bottomNav, { paddingBottom: Math.max(10, inset.bottom), paddingTop: Math.round(8 * scale) }]}>
          {tabs.map(name => {
            const isActive = name === 'Phrases';
            const displayName = name === 'Phrases' ? 'Phrasebook' : name;

            return (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityLabel={displayName}
                onPress={() => {
                  if (onTabPress) onTabPress(name);
                }}
                style={({ pressed }) => [
                  styles.navTab,
                  isActive && styles.navTabActive,
                  pressed && { opacity: 0.7 },
                  { paddingVertical: Math.round(6 * scale) },
                ]}
              >
                <NavIcon name={name} size={Math.round(20 * scale)} color={isActive ? teal : '#628087'} />
                <Text style={[styles.navLabel, isActive && styles.navLabelActive, { fontSize: Math.round(11 * scale) }]}>
                  {displayName}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Language Selection Modal */}
        <Modal
          visible={Boolean(pickerType)}
          transparent
          animationType="fade"
          onRequestClose={() => setPickerType(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalSheet, { width: w, maxHeight: '74%', paddingBottom: Math.max(22, inset.bottom) }]}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>
                    {pickerType === 'source' ? 'Select Spoken Language' : 'Select Target Language'}
                  </Text>
                  <Text style={styles.modalSubTitle}>
                    14 built-in base languages · Download others anytime
                  </Text>
                </View>
                <Pressable onPress={() => setPickerType(null)} style={styles.modalCloseBtn}>
                  <Text style={styles.modalCloseText}>✕</Text>
                </Pressable>
              </View>

              <TextInput
                placeholder="Search languages..."
                placeholderTextColor="#7fa49d"
                value={languageSearch}
                onChangeText={setLanguageSearch}
                style={styles.modalSearchInput}
              />

              <FlatList
                keyboardShouldPersistTaps="handled"
                keyExtractor={item => item.code}
                data={pickerType ? LIVE_LANGUAGES.filter(item =>
                  (item.name + ' ' + (item.native || '') + ' ' + item.code)
                    .toLowerCase()
                    .includes(languageSearch.trim().toLowerCase())
                ) : []}
                renderItem={({ item }) => {
                  const itemBase = (item.code === 'cmn' ? 'zh' : item.code).split('-')[0].toLowerCase();
                  const isSelected =
                    pickerType === 'source' ? source.code === item.code : target.code === item.code;
                  const isBuiltin = isBuiltinLanguage(item.code);
                  const isDownloaded = downloadedCodes.includes(itemBase);
                  const isDownloadingThis = downloadingCode === itemBase;

                  return (
                    <Pressable
                      key={item.code}
                      onPress={() => {
                        if (pickerType === 'source') {
                          if (item.code === target.code) {
                            if (onUpdateTarget) onUpdateTarget(source);
                          }
                          if (onUpdateSource) onUpdateSource(item);
                        } else {
                          if (item.code === source.code) {
                            if (onUpdateSource) onUpdateSource(target);
                          }
                          if (onUpdateTarget) onUpdateTarget(item);
                        }
                        setPickerType(null);
                      }}
                      style={styles.pickerItem}
                    >
                      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.pickerItemFlag}>{item.flag}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.pickerItemName}>{item.name}</Text>
                          {item.native ? <Text style={styles.pickerItemNative}>{item.native}</Text> : null}
                        </View>
                      </View>

                      {/* Status Badges / Download Trigger */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {isBuiltin ? (
                          <View style={styles.badgeBuiltin}>
                            <Text style={styles.badgeBuiltinText}>Built-in</Text>
                          </View>
                        ) : isDownloaded ? (
                          <View style={styles.badgeDownloaded}>
                            <Text style={styles.badgeDownloadedText}>✓ Downloaded</Text>
                          </View>
                        ) : (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Download ${item.name} pack`}
                            disabled={isDownloadingThis}
                            onPress={(e) => {
                              e.stopPropagation();
                              handleDownloadPack(item.code);
                            }}
                            style={styles.pickerDownloadBtn}
                          >
                            <Text style={styles.pickerDownloadBtnText}>
                              {isDownloadingThis ? `${downloadProgress}%` : `⬇️ 14 KB`}
                            </Text>
                          </Pressable>
                        )}

                        {isSelected && (
                          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                            <Path d="M20 6L9 17l-5-5" stroke={teal} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                          </Svg>
                        )}
                      </View>
                    </Pressable>
                  );
                }}
              />
            </View>
          </View>
        </Modal>

        {/* Space Management & Downloaded Packs Modal */}
        <Modal
          visible={storageModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setStorageModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalSheet, { width: w, maxHeight: '68%', paddingBottom: Math.max(22, inset.bottom) }]}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Phrasebook Storage</Text>
                  <Text style={styles.modalSubTitle}>
                    Manage downloaded offline travel packs
                  </Text>
                </View>
                <Pressable onPress={() => setStorageModalVisible(false)} style={styles.modalCloseBtn}>
                  <Text style={styles.modalCloseText}>✕</Text>
                </Pressable>
              </View>

              {/* Storage Overview Card */}
              <View style={styles.storageOverviewCard}>
                <View style={styles.storageStatCol}>
                  <Text style={styles.storageStatValue}>14</Text>
                  <Text style={styles.storageStatLabel}>Base Languages</Text>
                  <Text style={styles.storageStatSub}>Built-in (0 KB)</Text>
                </View>
                <View style={styles.storageStatDivider} />
                <View style={styles.storageStatCol}>
                  <Text style={[styles.storageStatValue, { color: teal }]}>{downloadedCodes.length}</Text>
                  <Text style={styles.storageStatLabel}>Downloaded Packs</Text>
                  <Text style={styles.storageStatSub}>{storageInfo.formatted} total</Text>
                </View>
              </View>

              <Text style={styles.storageListHeader}>Installed Language Packs</Text>

              <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 220 }}>
                {downloadedCodes.length === 0 ? (
                  <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                    <Text style={{ color: muted, fontSize: 13.5 }}>No extra packs downloaded yet.</Text>
                    <Text style={{ color: muted, fontSize: 12, marginTop: 4 }}>
                      Select any language in the picker to download its offline pack.
                    </Text>
                  </View>
                ) : (
                  downloadedCodes.map(code => {
                    const match = LIVE_LANGUAGES.find(
                      l => (l.code === 'cmn' ? 'zh' : l.code).split('-')[0].toLowerCase() === code
                    );
                    const name = match ? match.name : code.toUpperCase();
                    const flag = match ? match.flag : '🌐';

                    return (
                      <View key={code} style={styles.storagePackRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                          <Text style={{ fontSize: 20 }}>{flag}</Text>
                          <View>
                            <Text style={styles.storagePackName}>{name}</Text>
                            <Text style={styles.storagePackSize}>Offline travel pack · ~14 KB</Text>
                          </View>
                        </View>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Delete ${name} pack`}
                          onPress={() => handleDeletePack(code)}
                          style={styles.storageDeleteBtn}
                        >
                          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                            <Path
                              d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                              stroke="#d9534f"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </Svg>
                          <Text style={styles.storageDeleteBtnText}>Delete</Text>
                        </Pressable>
                      </View>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#d9eeee',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingBottom: 6,
  },
  title: {
    fontWeight: '800',
    color: ink,
    letterSpacing: -0.8,
  },
  subtitle: {
    color: muted,
    fontWeight: '500',
    marginTop: 2,
  },
  storageHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cceae3',
  },
  storageHeaderBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: teal,
  },
  searchButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#edf8f5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d9eee8',
  },
  searchButtonActive: {
    backgroundColor: teal,
    borderColor: teal,
  },
  searchBarWrapper: {
    paddingVertical: 6,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1.5,
    borderColor: '#d7ece6',
    shadowColor: '#0a3d38',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: ink,
    paddingVertical: 0,
  },
  clearSearchBtn: {
    padding: 4,
  },
  clearSearchText: {
    fontSize: 14,
    color: muted,
    fontWeight: '700',
  },
  langCardWrapper: {
    paddingVertical: 8,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: '#e1f2ef',
    shadowColor: '#0a3d38',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  langPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1.2,
    borderColor: '#dff1ee',
  },
  langPillPressed: {
    backgroundColor: '#f0fcfb',
    borderColor: '#78dfd4',
  },
  langFlag: {
    fontSize: 18,
    marginRight: 6,
  },
  langName: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    color: ink,
  },
  langChevron: {
    fontSize: 14,
    color: '#57787f',
    fontWeight: '700',
  },
  downloadBannerWrapper: {
    paddingVertical: 4,
  },
  downloadBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#e6f7f4',
    borderWidth: 1.5,
    borderColor: '#b4e5db',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#005f56',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  downloadBannerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  downloadBannerIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadBannerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: ink,
  },
  downloadBannerSubtitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: muted,
    marginTop: 1,
  },
  downloadBannerBtn: {
    backgroundColor: teal,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  downloadBannerBtnText: {
    color: '#ffffff',
    fontSize: 12.5,
    fontWeight: '700',
  },
  installedBadgeWrapper: {
    paddingVertical: 3,
  },
  installedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0faf8',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cceae3',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  installedBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: teal,
  },
  deletePackBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  deletePackBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#d9534f',
  },
  categoriesContainer: {
    paddingVertical: 6,
  },
  categoriesScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryPillActive: {
    backgroundColor: teal,
    shadowColor: '#005f56',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryPillInactive: {
    backgroundColor: '#ffffff',
    borderWidth: 1.2,
    borderColor: '#e0f0ed',
  },
  categoryText: {
    fontSize: 13.5,
    letterSpacing: -0.2,
  },
  categoryTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  categoryTextInactive: {
    color: '#3a5c62',
    fontWeight: '600',
  },
  subHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingBottom: 8,
  },
  categoryTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    color: ink,
    letterSpacing: -0.4,
  },
  phraseCount: {
    fontSize: 13,
    fontWeight: '600',
    color: muted,
  },
  cardsList: {
    gap: 10,
    flexGrow: 1,
  },
  phraseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.2,
    borderColor: '#e2f4f1',
    shadowColor: '#0a3d38',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  textColumn: {
    flex: 1,
    paddingRight: 12,
  },
  originalText: {
    fontSize: 16,
    fontWeight: '700',
    color: ink,
    lineHeight: 22,
  },
  translatedText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: teal,
    lineHeight: 20,
    marginTop: 4,
  },
  translatedTextPending: {
    color: '#8faea7',
    fontStyle: 'italic',
    fontSize: 13,
  },
  audioButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#d8f6f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioButtonPending: {
    backgroundColor: '#e8f2ef',
  },
  audioButtonPlaying: {
    backgroundColor: teal,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ink,
  },
  emptySub: {
    fontSize: 13,
    color: muted,
    textAlign: 'center',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: '#e0f1ee',
    shadowColor: '#0a3c39',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  navTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderRadius: 20,
  },
  navTabActive: {
    backgroundColor: '#d8f6f2',
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#628087',
  },
  navLabelActive: {
    color: teal,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10,35,38,0.42)',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: ink,
  },
  modalSubTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: muted,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#edf7f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    fontSize: 13,
    fontWeight: '800',
    color: muted,
  },
  modalSearchInput: {
    backgroundColor: '#f6fbf9',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#d7ece6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: ink,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderColor: '#ebf4f1',
  },
  pickerItemFlag: {
    fontSize: 20,
    marginRight: 10,
  },
  pickerItemName: {
    fontSize: 14,
    fontWeight: '700',
    color: ink,
  },
  pickerItemNative: {
    fontSize: 11.5,
    color: muted,
    marginTop: 1,
  },
  badgeBuiltin: {
    backgroundColor: '#e6faf0',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#bce5d0',
  },
  badgeBuiltinText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#317b59',
  },
  badgeDownloaded: {
    backgroundColor: '#d8f6f2',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#aee4dc',
  },
  badgeDownloadedText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: teal,
  },
  pickerDownloadBtn: {
    backgroundColor: '#edf7f5',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#d2ede6',
  },
  pickerDownloadBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#326861',
  },
  storageOverviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3fbf9',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#d2eee7',
  },
  storageStatCol: {
    flex: 1,
    alignItems: 'center',
  },
  storageStatValue: {
    fontSize: 20,
    fontWeight: '800',
    color: ink,
  },
  storageStatLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: ink,
    marginTop: 2,
  },
  storageStatSub: {
    fontSize: 10.5,
    color: muted,
    marginTop: 1,
  },
  storageStatDivider: {
    width: 1,
    height: 38,
    backgroundColor: '#d5eee7',
  },
  storageListHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: ink,
    marginTop: 6,
  },
  storagePackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#ebf4f1',
  },
  storagePackName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: ink,
  },
  storagePackSize: {
    fontSize: 11,
    color: muted,
    marginTop: 1,
  },
  storageDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#fdf2f2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f5c6cb',
  },
  storageDeleteBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#d9534f',
  },
});
