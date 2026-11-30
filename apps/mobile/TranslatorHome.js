import {saveLocalProfile,saveLanguagePair} from './localSession';
import CameraTranslate from './CameraTranslate';
import ModeBadge from './ModeBadge';
import {requireOptionalNativeModule} from 'expo';
import { LIVE_LANGUAGES, liveLanguage } from './liveLanguages';
import { Waveform, useWavePhase } from './Waveform';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, AccessibilityInfo, Animated, Easing, FlatList, Image, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { POPULAR_LANGUAGES } from './ProfileSetup';
import ProfileScreen, { AvatarImage } from './ProfileScreen';
import ConversationScreen from './ConversationScreen';
import PhrasebookScreen from './PhrasebookScreen';
import HybridTranslate from './HybridTranslate';

const ink = '#112d33', teal = '#008e85';
const icons = {
  Translate: 'M3 10.5 12 3l9 7.5v9.5a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z',
  Conversation: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10Z',
  Phrases: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-2H2V3ZM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-2h7V3Z',
  Profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  Type: 'M2 5h20v14H2Z M6 9h2m2 0h2m2 0h2m-8 6h8',
  Camera: 'M2 7h5l2-3h6l2 3h5v14H2Z M15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  Bell: 'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4Z M10 20q2 3 4 0',
  Swap: 'M20 8H4m0 0l4-4M4 8l4 4m12 8H4m16 0l-4-4m4 4l-4 4',
  Mic: 'M12 2a3.5 3.5 0 0 0-3.5 3.5v5a3.5 3.5 0 0 0 7 0v-5A3.5 3.5 0 0 0 12 2ZM18 10.5v.5a6 6 0 0 1-12 0v-.5M12 17v4M8 21h8',
};

function Icon({ name, size = 22, color = teal }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={icons[name]} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const phrases = [
  ['How much is this?', 'これはいくらですか？', '¿Cuánto cuesta esto?', 'यह कितने का है?', 'Combien ça coûte ?', 'Wie viel kostet das?', '这个多少钱？', '이거 얼마예요?', 'Quanto costa?', 'Quanto custa?', 'كم سعر هذا؟', 'Сколько это стоит?', 'อันนี้ราคาเท่าไหร่', 'Cái này giá bao nhiêu?'],
  ['Thank you.', 'ありがとうございます。', 'Gracias.', 'धन्यवाद।', 'Merci.', 'Danke.', '谢谢。', '감사합니다.', 'Grazie.', 'Obrigado.', 'شكراً.', 'Спасибо.', 'ขอบคุณ', 'Cảm ơn.'],
  ['Where is the station?', '駅はどこですか？', '¿Dónde está la estación?', 'स्टेशन कहाँ है?', 'Où est la gare ?', 'Wo ist der Bahnhof?', '车站在哪里？', '역이 어디예요?', 'Dov’è la stazione?', 'Onde fica a estação?', 'أين المحطة؟', 'Где станция?', 'สถานีอยู่ที่ไหน', 'Nhà ga ở đâu?'],
];
const phraseCodes = ['en','ja','es','hi','fr','de','zh','ko','it','pt','ar','ru','th','vi'];
const phraseIn = (row, lang) => row[phraseCodes.indexOf(lang.code === 'cmn' ? 'zh' : lang.code.split('-')[0])];
const tabs = ['Translate', 'Conversation', 'Phrases', 'Profile'];

function AnimatedMicSection({ visible, scale, sOrb, sMicTitle, sCaption, onOpenVoice, reduceMotion }) {
  const orbRef = useRef(null);
  const [pressed, setPressed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const hoverAnim = useState(() => new Animated.Value(0))[0];
  const pressAnim = useState(() => new Animated.Value(1))[0];
  const phase = useWavePhase(pressed, visible);

  // Hover spring animation (scale and depth only, no vertical movement)
  useEffect(() => {
    Animated.spring(hoverAnim, {
      toValue: isHovered ? 1 : 0,
      friction: 6,
      tension: 110,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [isHovered, hoverAnim]);

  const handlePressIn = () => {
    setPressed(true);
    Animated.spring(pressAnim, {
      toValue: 0.92,
      friction: 5,
      tension: 220,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const handlePressOut = () => {
    setPressed(false);
    Animated.spring(pressAnim, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const handleClick = () => {
    if (reduceMotion || !orbRef.current) { onOpenVoice(); return; }
    orbRef.current.measureInWindow((x,y,width,height) => {
      onOpenVoice(width && height ? {x:x+width/2,y:y+height/2,size:width} : null);
    });
  };

  const hoverScale = hoverAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05],
  });

  return (
    <View style={[s.micArea, { marginVertical: Math.round(8 * scale), overflow: 'visible', zIndex: 9999 }]}>
      <View style={[s.row, { gap: Math.round(12 * scale), alignItems: 'center', justifyContent: 'center', overflow: 'visible' }]}>
        <View>
          <Waveform scale={scale} phase={phase} isListening={pressed} />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tap to speak"
          onPress={handleClick}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onHoverIn={() => setIsHovered(true)}
          onHoverOut={() => setIsHovered(false)}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            padding: Math.round(6 * scale),
          }}
        >
          {/* 3D Ball Container: Pure 3D sphere with hover/press scale and slow fluid glide down */}
          <Animated.View
            style={{
              transform: [
                { scale: hoverScale },
                { scale: pressAnim },
              ],
            }}
          >
            <View ref={orbRef} collapsable={false} style={{ width: sOrb, height: sOrb, alignItems: 'center', justifyContent: 'center' }}>
              <Svg pointerEvents="none" width={sOrb} height={sOrb} viewBox="0 0 100 100"
                style={{ position: 'absolute', top: 0, left: 0 }}>
                <Defs>
                  <RadialGradient id="micShadow" cx="50%" cy="50%" rx="50%" ry="50%">
                    <Stop offset="0.68" stopColor="#006b61" stopOpacity={0.19} />
                    <Stop offset="1" stopColor="#006b61" stopOpacity={0} />
                  </RadialGradient>
                  <SvgLinearGradient id="micRim" x1="15%" y1="0%" x2="85%" y2="100%">
                    <Stop offset="0" stopColor="#f1fffc" />
                    <Stop offset="0.42" stopColor="#c5f5ed" />
                    <Stop offset="1" stopColor="#82d8cd" />
                  </SvgLinearGradient>
                </Defs>
                <Circle cx="50" cy="53" r="47" fill="url(#micShadow)" />
                <Circle cx="49.8" cy="50.9" r="45" fill="url(#micRim)"
                  stroke="#97d9d0" strokeWidth="0.7" />
                <Path d="M 9 46 A 42 42 0 0 1 52 9" fill="none"
                  stroke="#ffffff" strokeOpacity="0.88" strokeWidth="1.15" strokeLinecap="round" />
              </Svg>
              <Image
                source={require('./assets/home/microphone.webp')}
                resizeMode="contain"
                style={{ width: '88%', height: '88%' }}
              />
            </View>
          </Animated.View>
        </Pressable>

        <View>
          <Waveform reverse scale={scale} phase={phase} isListening={pressed} />
        </View>
      </View>
    </View>
  );
}

function ThreeDSwapButton({ onPress, size, scale, rotation }) {
  const [isHovered, setIsHovered] = useState(false);
  const pressAnim = useState(() => new Animated.Value(1))[0];

  const handlePressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.9,
      useNativeDriver: Platform.OS !== 'web',
      speed: 30,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      useNativeDriver: Platform.OS !== 'web',
      speed: 25,
      bounciness: 6,
    }).start();
  };

  const iconSize = Math.round(size * 0.48);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Swap languages"
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      style={{
        marginTop: Math.round(18 * scale),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Outer ambient glow backlight */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: size * 1.22,
          height: size * 1.22,
          borderRadius: (size * 1.22) / 2,
          backgroundColor: '#1ae5cb',
          opacity: isHovered ? 0.35 : 0.2,
        }}
      />

      {/* 3D Sphere Body with Press Scale Animation */}
      <Animated.View
        style={{
          transform: [{ scale: pressAnim }],
        }}
      >
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            shadowColor: '#005f56',
            shadowOffset: { width: 0, height: isHovered ? 6 : 4 },
            shadowOpacity: isHovered ? 0.5 : 0.38,
            shadowRadius: isHovered ? 12 : 8,
            elevation: isHovered ? 8 : 6,
            overflow: 'hidden',
            position: 'relative',
            backgroundColor: '#008b80',
          }}
        >
          {/* Multi-stop 3D Sphere Radial/Linear Lighting Gradient */}
          <LinearGradient
            colors={['#5bf8dc', '#22d3b6', '#00a392', '#006e64', '#00433c']}
            start={{ x: 0.1, y: 0.05 }}
            end={{ x: 0.9, y: 0.95 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Top-Left Glossy Specular Highlight Pill */}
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

          {/* Bottom Rim Bounce Light */}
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

          {/* Centered High-Contrast 3D White Swap Arrows */}
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View
              style={{
                transform: [{ rotate: rotation }],
              }}
            >
              <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
                {/* Subtle drop shadow underneath arrows for 3D depth */}
                <Path
                  d="M19 8H5M5 8l3.5-3.5M5 8l3.5 3.5 M5 16h14m0 0l-3.5-3.5M19 16l-3.5 3.5"
                  stroke="rgba(0, 48, 42, 0.42)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(0, 1)"
                />
                {/* Crisp foreground white arrows */}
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

function Button({ children, style, onPress, label }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [style, pressed && { opacity: 0.74 }]}>
      {children}
    </Pressable>
  );
}

export default function TranslatorHome({ profile, initialPair }) {
  const inset = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Platform.OS === 'web' ? Math.min(432, width) : width;

  const scale = Math.min(1.22, Math.max(0.95, w / 360));
  const sHeadline = Math.round(28 * scale);
  const sLineHeight = Math.round(33 * scale);
  const sBrand = Math.round(26 * scale);
  const sLogo = Math.round(48 * scale);
  const sPillH = Math.round(44 * scale);
  const sPillFont = Math.round(13.5 * scale);
  const sPillFlag = Math.round(18 * scale);
  const sShortcutPad = Math.round(18 * scale);
  const sShortcutIcon = Math.round(28 * scale);
  const sShortcutText = Math.round(13 * scale);
  const sOrb = Math.round(114 * scale);
  const sMicTitle = Math.round(20 * scale);
  const sCaption = Math.round(13 * scale);
  const sNavIcon = Math.round(20 * scale);
  const sNavText = Math.round(11 * scale);

  const [currentProfile, setCurrentProfile] = useState(profile);
  const [autoListen,setAutoListen] = useState(false);
  const [activeTab, setActiveTab] = useState('Translate');
  const [conversationReady,setConversationReady] = useState(false);
  const viewport = useRef(null);
  const [origin,setOrigin] = useState(null);
  const [spread] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; sub.remove(); };
  }, []);
  function openFromMic(point) {
    if (origin) return;
    setAutoListen(true);
    if (!point || !viewport.current || reduceMotion) {
      setActiveTab('Conversation'); return;
    }
    viewport.current.measureInWindow((left,top,width,height) => {
      const x = point.x-left, y = point.y-top;
      const radius = Math.hypot(Math.max(x,width-x), Math.max(y,height-y));
      spread.setValue(0);
      setConversationReady(false);
      setOrigin({x,y,size:point.size, zoom:2*(radius+4)/point.size});
    });
  }
  useEffect(() => {
    if (!origin || !conversationReady || activeTab !== 'Translate') return;
    const animation = Animated.timing(spread,{
      toValue:1,duration:reduceMotion ? 0 : 460,easing:Easing.bezier(0.44,0,0.18,1),
      useNativeDriver:Platform.OS !== 'web',isInteraction:false,
    });
    animation.start(({finished}) => {
      if (finished) { setActiveTab('Conversation'); setOrigin(null); }
    });
    return () => animation.stop();
  },[origin,conversationReady,activeTab,reduceMotion,spread]);
  const [currentProfileScreen, setCurrentProfileScreen] = useState('main');
  const [source, setSource] = useState(() => liveLanguage(initialPair?.source || profile?.language || POPULAR_LANGUAGES[0]));
  const [target, setTarget] = useState(() => liveLanguage(initialPair?.target || profile?.targetLanguage || (source.code === 'ja-JP' ? POPULAR_LANGUAGES[0] : POPULAR_LANGUAGES[1])));
  useEffect(() => {
    saveLanguagePair(source,target).catch(() => Alert.alert('Could not save languages','Your selections will last for this session.'));
  },[source,target]);
  const [pickerLanguages,setPickerLanguages] = useState(LIVE_LANGUAGES);
  const [panel, setPanel] = useState('');
  useEffect(() => {
    if (!['I speak','Translate to'].includes(panel) || pickerLanguages !== LIVE_LANGUAGES) return;
    let active = true;
    const api = requireOptionalNativeModule('BubbleLive');
    api?.translationPacks?.().then(rows => {
      const known = new Set(LIVE_LANGUAGES.map(l => l.code === 'cmn' ? 'zh' : l.code.split('-')[0]));
      const extra = rows.filter(r => !known.has(r.code)).map(r => ({code:r.code,name:r.name,native:r.name,flag:'🌐'}));
      if (active) setPickerLanguages([...LIVE_LANGUAGES,...extra]);
    }).catch(() => {});
    return () => { active = false; };
  },[panel,pickerLanguages]);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState('');

  const swapAnim = useState(() => new Animated.Value(0))[0];
  const [swapped, setSwapped] = useState(false);

  const handleSwap = () => {
    Animated.spring(swapAnim, {
      toValue: swapped ? 0 : 1,
      friction: 5,
      tension: 90,
      useNativeDriver: true,
    }).start();
    setSwapped(!swapped);
    swap();
  };

  const swapRotation = swapAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const open = name => { setNotice(''); setPanel(name); };
  const swap = () => {
    setSource(target);
    setTarget(source);
  };

  const usePhrase = row => {
    setHistory(items => [{ source, target, row }, ...items]);
    setPanel('');
  };
  const read = async entry => {
    try {
      await Speech.stop();
      Speech.speak(phraseIn(entry.row, entry.target), {
        language: entry.target.code,
        onError: () => {
          setNotice('Playback is unavailable for this voice.');
          setPanel('Playback');
        },
      });
    } catch {
      setNotice('Playback is unavailable on this device.');
      setPanel('Playback');
    }
  };
  useEffect(() => () => { Speech.stop().catch(() => {}); }, []);

  const phraseList = phrases.filter(row => phraseIn(row, target) && phraseIn(row, source));

  const choose = lang => {
    if (panel === 'I speak') {
      if (lang.code === target.code) setTarget(source);
      setSource(lang);
    } else {
      if (lang.code === source.code) setSource(target);
      setTarget(lang);
    }
    setPanel('');
  };

  const ripple = origin && (
    <Animated.View key="voice-reveal" accessible={false} importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, {overflow:'hidden',zIndex:10000,
        opacity:1}]}>
      {['#72d9ce','#abeae2','#e3f8f7'].map((color,index) => (
        <Animated.View key={color} style={{
          position:'absolute', left:origin.x-origin.size/2, top:origin.y-origin.size/2,
          width:origin.size, height:origin.size, borderRadius:origin.size/2, backgroundColor:color,
          transform:[{scale:spread.interpolate({inputRange:[index*0.085,1],outputRange:[0.88,origin.zoom],
            extrapolate:'clamp'})}],
        }} />
      ))}
      <Animated.Image source={require('./assets/home/microphone.webp')} resizeMode="contain"
        style={{position:'absolute',width:origin.size*0.88,height:origin.size*0.88,
          left:origin.x-origin.size*0.44,top:origin.y-origin.size*0.44,
          opacity:spread.interpolate({inputRange:[0,0.35,0.8,1],outputRange:[1,1,0,0]}),
          transform:[{scale:spread.interpolate({inputRange:[0,1],outputRange:[1,1.22]})}]}} />
    </Animated.View>
  );

  const showingConversation = activeTab === 'Conversation';
  const conversation = (origin || showingConversation) && (
    <Animated.View key="conversation" onLayout={() => setConversationReady(true)}
      pointerEvents={showingConversation ? 'auto' : 'none'}
      accessibilityElementsHidden={!showingConversation}
      importantForAccessibility={showingConversation ? 'auto' : 'no-hide-descendants'}
      style={[StyleSheet.absoluteFill, {alignItems:'center', zIndex:10001,
        opacity:origin ? spread.interpolate({inputRange:[0.55,0.98],outputRange:[0,1],extrapolate:'clamp'}) : 1}]}>
      <LinearGradient colors={['#e3f8f7','#f4fcfb','#caf2f0']} style={{width:w,flex:1}}>
        <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
        <ConversationScreen autoListen={autoListen} source={source} target={target}
          onUpdateSource={setSource} onUpdateTarget={setTarget} scale={scale}
          onBack={() => {setOrigin(null); setActiveTab('Translate');}} />
      </LinearGradient>
    </Animated.View>
  );

  if (activeTab === 'Phrases') {
    return (
      <View style={s.outer}>
        <PhrasebookScreen
          source={source}
          target={target}
          onUpdateSource={setSource}
          onUpdateTarget={setTarget}
          onBack={() => setActiveTab('Translate')}
          onTabPress={name => {
            if (name === 'Profile') setActiveTab('Profile');
            else if (name === 'Translate') setActiveTab('Translate');
            else if (name === 'Conversation') { setAutoListen(false); setActiveTab('Conversation'); }
            else if (name === 'Phrases') setActiveTab('Phrases');
          }}
          scale={scale}
        />
      </View>
    );
  }

  if (activeTab === 'Profile') {
    return (
      <View style={s.outer}>
        <ProfileScreen
          profile={currentProfile}
          onUpdateProfile={updated => {
            saveLocalProfile(updated).catch(() => Alert.alert('Could not save profile','Please retry your change before closing Bubble.'));
            setCurrentProfile(updated);
            if (updated.language && updated.language.code !== currentProfile.language?.code) setSource(liveLanguage(updated.language));
            if (updated.targetLanguage && updated.targetLanguage.code !== currentProfile.targetLanguage?.code) setTarget(liveLanguage(updated.targetLanguage));
          }}
          onBack={() => {
            setCurrentProfileScreen('main');
            setActiveTab('Translate');
          }}
          onScreenChange={setCurrentProfileScreen}
          scale={scale}
        />
        {currentProfileScreen === 'main' && (
          <View style={[s.bottomNav, { width: w, paddingBottom: Math.max(10, inset.bottom), paddingTop: Math.round(8 * scale) }]}>
            {tabs.map(name => {
              const isActive = activeTab === name;
              return (
                <Button
                  key={name}
                  onPress={() => {
                    if (name === 'Profile') setActiveTab('Profile');
                    else if (name === 'Translate') setActiveTab('Translate');
                    else if (name === 'Conversation') {setAutoListen(false); setActiveTab('Conversation');}
                    else if (name === 'Phrases') setActiveTab('Phrases');
                    else { setActiveTab('Translate'); open(name); }
                  }}
                  style={[s.navTab, isActive && s.navTabActive, { paddingVertical: Math.round(6 * scale) }]}
                >
                  <Icon name={name} size={sNavIcon} color={isActive ? teal : '#628087'} />
                  <Text style={[s.navLabel, isActive && s.navLabelActive, { fontSize: sNavText }]}>
                    {name === 'Phrases' ? 'Phrasebook' : name}
                  </Text>
                </Button>
              );
            })}
          </View>
        )}
      </View>
    );
  }

  return (
    <View ref={viewport} collapsable={false} style={s.outer}>
      {!showingConversation && <LinearGradient colors={['#e3f8f7', '#f4fcfb', '#caf2f0']} style={{ width: w, flex: 1, paddingTop: inset.top }}>
        <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

        <View style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={[s.content, { paddingHorizontal: Math.round(16 * scale), paddingTop: Math.round(8 * scale) }]} showsVerticalScrollIndicator={false}>
            <View style={{ gap: Math.round(10 * scale) }}>
              {/* Header */}
              <View style={s.header}>
                <Image source={require('./assets/onboarding/bubble.webp')} style={{ width: sLogo, height: sLogo }} />
                <Text style={[s.brand, { fontSize: sBrand, lineHeight: Math.round(sBrand * 1.15) }]}>Bubble</Text>
                <ModeBadge/>
                <Button label="Notifications" onPress={() => open('Notifications')} style={[s.iconButton, { width: Math.round(38 * scale), height: Math.round(42 * scale) }]}>
                  <Icon name="Bell" color={ink} size={Math.round(21 * scale)} />
                </Button>
                <Button
                  label="Open profile"
                  onPress={() => {
                    setCurrentProfileScreen('main');
                    setActiveTab('Profile');
                  }}
                  style={[
                    s.avatar,
                    {
                      width: Math.round(34 * scale),
                      height: Math.round(34 * scale),
                      borderRadius: Math.round(17 * scale),
                      overflow: 'hidden',
                      borderWidth: 1.5,
                      borderColor: '#ffffff',
                    },
                  ]}
                >
                  <AvatarImage uri={currentProfile?.avatarUri} size={Math.round(34 * scale)} scale={scale} />
                </Button>
              </View>

              {/* Hero Banner */}
              <View style={[s.hero, { minHeight: Math.round(116 * scale) }]}>
                <Image pointerEvents="none" resizeMode="contain" source={require('./assets/onboarding/mainbg.webp')} style={s.mountain} />
                <View style={[s.heroTextWrap, { transform: [{ translateY: Math.round(-12 * scale) }] }]}>
                  <Text numberOfLines={1} style={[s.headlineTop, { fontSize: sHeadline, lineHeight: sLineHeight }]}>Talk to the world,</Text>
                  <Text numberOfLines={1} style={[s.headlineBottom, { fontSize: sHeadline, lineHeight: sLineHeight }]}>without limits.</Text>
                </View>
              </View>

              {/* Language Selection Card */}
              <View style={[s.card, s.selectorsCard]}>
                <View style={s.selectorCol}>
                  <Text style={[s.selectorLabel, { fontSize: Math.round(11 * scale) }]}>From</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`From, ${source.name}`}
                    onPress={() => open('I speak')}
                    style={({ pressed }) => [s.selectorPill, { height: sPillH }, pressed && s.selectorPillActive]}
                  >
                    <Text style={[s.selectorFlag, { fontSize: sPillFlag }]}>{source.flag}</Text>
                    <Text numberOfLines={1} style={[s.selectorText, { fontSize: sPillFont }]}>{source.name}</Text>
                    <Text style={[s.selectorChevron, { fontSize: Math.round(14 * scale) }]}>⌄</Text>
                  </Pressable>
                </View>

                {/* 3D Spherical Swap Button */}
                <ThreeDSwapButton
                  onPress={handleSwap}
                  size={Math.round(42 * scale)}
                  scale={scale}
                  rotation={swapRotation}
                />

                <View style={s.selectorCol}>
                  <Text style={[s.selectorLabel, { fontSize: Math.round(11 * scale) }]}>To</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`To, ${target.name}`}
                    onPress={() => open('Translate to')}
                    style={({ pressed }) => [s.selectorPill, { height: sPillH }, pressed && s.selectorPillActive]}
                  >
                    <Text style={[s.selectorFlag, { fontSize: sPillFlag }]}>{target.flag}</Text>
                    <Text numberOfLines={1} style={[s.selectorText, { fontSize: sPillFont }]}>{target.name}</Text>
                    <Text style={[s.selectorChevron, { fontSize: Math.round(14 * scale) }]}>⌄</Text>
                  </Pressable>
                </View>
              </View>
            </View>

            {/* 3D Voice Mic with Waveform Visualizers */}
            <AnimatedMicSection visible={!panel}
              scale={scale}
              sOrb={sOrb}
              sMicTitle={sMicTitle}
              sCaption={sCaption}
              reduceMotion={reduceMotion}
              onOpenVoice={openFromMic}
            />

            {/* Quick Travel Shortcuts */}
            <View style={[s.shortcutsRow, { gap: Math.round(12 * scale) }]}>
              {[
                { name: 'Type', icon: 'Type' },
                { name: 'Camera', icon: 'Camera' },
                { name: 'Phrases', icon: 'Phrases' },
              ].map(item => (
                <Button
                  key={item.name}
                  onPress={() => {
                    if (item.name === 'Phrases') {
                      setActiveTab('Phrases');
                    } else {
                      open(item.name);
                    }
                  }}
                  style={[s.shortcutCard, { paddingVertical: sShortcutPad }]}
                >
                  <Icon name={item.icon} size={sShortcutIcon} color={teal} />
                  <Text style={[s.shortcutLabel, { fontSize: sShortcutText }]}>{item.name}</Text>
                </Button>
              ))}
            </View>
          </ScrollView>

          {/* Bottom Navigation */}
          <View style={[s.bottomNav, { paddingBottom: Math.max(10, inset.bottom), paddingTop: Math.round(8 * scale) }]}>
            {tabs.map(name => {
              const isActive = activeTab === name;
              return (
                <Button
                  key={name}
                  onPress={() => {
                    if (name === 'Profile') setActiveTab('Profile');
                    else if (name === 'Translate') setActiveTab('Translate');
                    else if (name === 'Conversation') {setAutoListen(false); setActiveTab('Conversation');}
                    else if (name === 'Phrases') setActiveTab('Phrases');
                    else { setActiveTab('Translate'); open(name); }
                  }}
                  style={[s.navTab, isActive && s.navTabActive, { paddingVertical: Math.round(6 * scale) }]}
                >
                  <Icon name={name} size={sNavIcon} color={isActive ? teal : '#628087'} />
                  <Text style={[s.navLabel, isActive && s.navLabelActive, { fontSize: sNavText }]}>
                    {name === 'Phrases' ? 'Phrasebook' : name}
                  </Text>
                </Button>
              );
            })}
          </View>
        </View>

        {/* Language Selection Modal */}
        <Modal visible={!!panel} transparent animationType="fade" onRequestClose={() => setPanel('')}>
          <View style={s.overlay}>
            <Pressable accessibilityLabel="Dismiss" onPress={() => setPanel('')} style={StyleSheet.absoluteFill} />
            <View style={[s.sheet, { width: w, paddingBottom: Math.max(22, inset.bottom) }]}>
              <View style={s.row}>
                <Text style={s.sheetTitle}>{panel}</Text>
                <Button label="Close" onPress={() => setPanel('')} style={s.iconButton}>
                  <Text style={{ fontSize: 24 }}>×</Text>
                </Button>
              </View>
              {['I speak', 'Translate to'].includes(panel) ? (
                <FlatList
                  data={pickerLanguages}
                  keyboardShouldPersistTaps="handled"
                  keyExtractor={lang => lang.code}
                  renderItem={({ item: lang }) => (
                    <Button onPress={() => choose(lang)} style={s.item}>
                      <Text style={s.line}>{lang.flag}   {lang.name}</Text>
                    </Button>
                  )}
                />
              ) : (
              <ScrollView keyboardShouldPersistTaps="handled">
                {panel === 'Type' && <HybridTranslate source={source} target={target} onPhrases={() => {setPanel(''); setActiveTab('Phrases');}} />}
                {panel === 'Camera' && <CameraTranslate target={target} languages={pickerLanguages} />}
                {['Conversation', 'Phrasebook', 'Voice translation'].includes(panel) && (
                  <>
                    <Text style={s.help}>
                      {
                        ({
                          Conversation: 'Choose a phrase for this turn. Swap languages on the home screen for the reply.',
                          Phrasebook: 'Choose a travel phrase to translate.',
                          'Voice translation': 'Voice recognition is planned. Try a sample phrase for this language pair.',
                        })[panel]
                      }
                    </Text>
                    {phraseList.map(row => (
                      <Button key={row[0]} onPress={() => usePhrase(row)} style={s.item}>
                        <Text style={s.line}>{phraseIn(row, source)}</Text>
                        <Text style={s.caption}>{phraseIn(row, target)}</Text>
                      </Button>
                    ))}
                    {!phraseList.length && <Text style={s.help}>No matching bundled phrase.</Text>}
                  </>
                )}
                {panel === 'Notifications' && <Text style={s.help}>You're all caught up.</Text>}
                {panel === 'Playback' && <Text style={s.help}>{notice}</Text>}
                {panel === 'Profile' && (
                  <View style={s.item}>
                    <Text style={s.line}>{currentProfile?.fullName || 'Traveler'}</Text>
                    <Text style={s.caption}>
                      {currentProfile?.language?.name || source.name}
                      {currentProfile?.country?.name ? ' · ' + currentProfile.country.name : ''}
                    </Text>
                  </View>
                )}
                {panel === 'History' &&
                  (history.length ? (
                    history.map((entry, i) => (
                      <Button key={i} onPress={() => read(entry)} style={s.item}>
                        <Text style={s.line}>{phraseIn(entry.row, entry.source)}</Text>
                        <Text style={s.caption}>{phraseIn(entry.row, entry.target)}</Text>
                      </Button>
                    ))
                  ) : (
                    <Text style={s.help}>Your translated phrases will appear here.</Text>
                  ))}
              </ScrollView>
              )}
            </View>
          </View>
        </Modal>
      </LinearGradient>}
      {ripple}
      {conversation}
    </View>
  );
}

const s = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', backgroundColor: '#d9eeee' },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16, flexGrow: 1, justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 2 },
  brand: { fontSize: 26, lineHeight: 30, letterSpacing: -1.2, fontWeight: '800', color: ink, flex: 1 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 5, backgroundColor: '#e6faf0', borderRadius: 16, borderWidth: 1, borderColor: '#bce5d0' },
  dot: { width: 6, height: 6, borderRadius: 4, backgroundColor: '#389668' },
  badgeText: { fontSize: 10, fontWeight: '700', color: '#317b59' },
  iconButton: { width: 38, height: 42, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#155952', alignItems: 'center', justifyContent: 'center' },
  hero: { minHeight: 116, justifyContent: 'center', paddingVertical: 8, position: 'relative' },
  heroTextWrap: { maxWidth: '75%', zIndex: 1, justifyContent: 'center' },
  mountain: { position: 'absolute', right: -16, width: '76%', height: '125%', bottom: -4 },
  headlineTop: { fontSize: 28, lineHeight: 33, color: ink, fontWeight: '800', letterSpacing: -1.1 },
  headlineBottom: { fontSize: 28, lineHeight: 33, color: teal, fontWeight: '800', letterSpacing: -1.1 },
  card: { borderRadius: 28, backgroundColor: 'rgba(255,255,255,.94)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,.95)' },
  selectorsCard: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 14, shadowColor: '#0a3d38', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 18, elevation: 6 },
  selectorCol: { flex: 1, gap: 5 },
  selectorLabel: { fontSize: 11, fontWeight: '700', color: '#68888e', paddingLeft: 6, letterSpacing: 0.3 },
  selectorPill: { flexDirection: 'row', height: 44, paddingHorizontal: 12, alignItems: 'center', borderRadius: 22, backgroundColor: '#ffffff', borderWidth: 1.5, borderColor: '#e1f2ef', shadowColor: '#0a3c39', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  selectorPillActive: { backgroundColor: '#f0fcfb', borderColor: '#78dfd4' },
  selectorFlag: { fontSize: 18, marginRight: 7 },
  selectorText: { flex: 1, fontSize: 13.5, fontWeight: '700', color: ink },
  selectorChevron: { fontSize: 14, color: '#45666b', fontWeight: '700', marginLeft: 2 },
  swapBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: teal, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  micArea: { alignItems: 'center', paddingVertical: 20, gap: 6 },
  basicMicBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: teal, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  micTitle: { fontSize: 20, fontWeight: '800', color: ink, marginTop: 8 },
  caption: { fontSize: 13, fontWeight: '500', color: '#5f8086' },
  shortcutsRow: { flexDirection: 'row', gap: 12 },
  shortcutCard: { flex: 1, backgroundColor: '#ffffff', borderRadius: 22, paddingVertical: 18, alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderColor: '#e2f4f1', shadowColor: '#0a3c39', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  shortcutLabel: { fontSize: 13, fontWeight: '700', color: ink },
  bottomNav: { flexDirection: 'row', backgroundColor: '#ffffff', paddingHorizontal: 12, paddingTop: 10, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderTopWidth: 1, borderColor: '#e0f1ee', shadowColor: '#0a3c39', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 4 },
  navTab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 6, borderRadius: 20 },
  navTabActive: { backgroundColor: '#d8f6f2' },
  navLabel: { fontSize: 11, fontWeight: '600', color: '#628087' },
  navLabelActive: { color: teal, fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: 'rgba(14,49,52,.32)', alignItems: 'center', justifyContent: 'flex-end' },
  sheet: { maxHeight: '75%', backgroundColor: '#f6fcfb', padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  sheetTitle: { flex: 1, fontSize: 22, fontWeight: '700', color: ink },
  help: { color: '#486367', marginVertical: 12, lineHeight: 21 },
  item: { paddingVertical: 13, gap: 3, borderBottomWidth: 1, borderColor: '#d8ebe8' },
  input: { backgroundColor: 'white', borderWidth: 1, borderColor: '#bedfdb', borderRadius: 12, padding: 12, color: ink },
  line: { fontSize: 15, color: ink, fontWeight: '600' },
});
