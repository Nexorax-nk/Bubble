import ModeBadge from './ModeBadge';
import { LIVE_LANGUAGES, liveLanguage } from './liveLanguages';
import { useLiveInterpreter } from './useLiveInterpreter';

import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, FlatList, AppState, BackHandler, Easing, Image, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, Vibration, View, useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient as SvgGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { POPULAR_LANGUAGES } from './ProfileSetup';



const ink = '#112d33';
const teal = '#008b80';
const muted = '#65868c';

function SvgIcon({ name, size = 20, color = teal }) {
  const icons = {
    ChevronLeft: <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
    Speaker: (
      <>
        <Path d="M11 5L6 9H2v6h4l5 4V5z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Path d="M19.07 4.93a10 10 0 0 1 0 14.14" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
    Keyboard: (
      <>
        <Rect x="2" y="4" width="20" height="16" rx="3" stroke={color} strokeWidth="1.8" />
        <Path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
    Trash: (
      <>
        <Path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    Send: <Path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
    Check: <Path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />,
    AutoPlayOn: (
      <>
        <Path d="M11 5L6 9H2v6h4l5 4V5z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {icons[name] || null}
    </Svg>
  );
}

// 3D Spherical Swap Button
function ThreeDSwapButton({ onPress, size = 38, rotation }) {
  const pressAnim = useState(() => new Animated.Value(1))[0];

  const handlePressIn = () => {
    Animated.spring(pressAnim, { toValue: 0.9, useNativeDriver: Platform.OS !== 'web', speed: 30 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(pressAnim, { toValue: 1, useNativeDriver: Platform.OS !== 'web', speed: 25 }).start();
  };

  const iconSize = Math.round(size * 0.46);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Swap conversation languages"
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

// Two overlapping speech bubbles mirror the two speakers in the controls below.
const ConversationMark = React.memo(function ConversationMark() {
  return <Svg accessible={false} width={158} height={96} viewBox="0 0 180 110">
    <Defs>
      <SvgGradient id="voiceGlass" x1="0%" y1="0%" x2="85%" y2="100%">
        <Stop offset="0" stopColor="#68e2cc"/><Stop offset="0.42" stopColor="#14a596"/>
        <Stop offset="1" stopColor="#08655f"/>
      </SvgGradient>
      <SvgGradient id="replyGlass" x1="0%" y1="0%" x2="75%" y2="100%">
        <Stop offset="0" stopColor="#ffffff"/><Stop offset="1" stopColor="#ceefe8"/>
      </SvgGradient>
      <RadialGradient id="voiceShade">
        <Stop offset="0" stopColor="#26796f" stopOpacity={0.20}/>
        <Stop offset="1" stopColor="#26796f" stopOpacity={0}/>
      </RadialGradient>
    </Defs>
    <Ellipse cx="92" cy="96" rx="55" ry="7" fill="url(#voiceShade)"/>
    <G transform="rotate(8 119 51)">
      <Path d="M106 24H132Q151 24 151 43V57Q151 71 139 74L142 85Q132 83 123 75H106Q87 75 87 57V43Q87 24 106 24Z"
        fill="url(#replyGlass)" stroke="#a4d8ce" strokeWidth="1.4"/>
      {[114,124,134].map(x => <Circle key={x} cx={x} cy="50" r="2.5" fill="#4b9589"/>)}
    </G>
    <G transform="rotate(-8 76 53)">
      <Path d="M59 16H88Q110 16 110 39V61Q110 82 88 82H68Q57 91 42 94L46 78Q35 73 35 59V39Q35 16 59 16Z"
        fill="url(#voiceGlass)" stroke="#1eaa9a" strokeWidth="1.4"/>
      <Path d="M40 42Q40 22 59 21H83" stroke="#befff0" strokeWidth="2" strokeOpacity={0.75} strokeLinecap="round" fill="none"/>
      <Rect x="67" y="31" width="14" height="25" rx="7" fill="#f2fffc"/>
      <Path d="M70 39H74M70 43H74" stroke="#83cfc1" strokeLinecap="round" strokeWidth="1.4"/>
      <Path d="M61 48a13 13 0 0 0 26 0M74 61v6m-6 0h12" fill="none" stroke="#f2fffc" strokeWidth="3" strokeLinecap="round"/>
    </G>
  </Svg>;
});

const ConversationBackdrop = React.memo(function ConversationBackdrop() {
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <LinearGradient colors={['#d4f5ec','#f8fdfb','#e2f3f4']} locations={[0,0.49,1]}
      start={{x:0,y:0}} end={{x:0.85,y:1}} style={StyleSheet.absoluteFill} />
    <Svg width="100%" height="100%" viewBox="0 0 360 800" preserveAspectRatio="none">
      <Path d="M0 410 C106 358 190 480 360 337 V800 H0Z" fill="#bce8e2" opacity={0.18}/>
      <Path d="M0 444 C123 368 232 502 360 366" fill="none" stroke="white" strokeWidth={1.2} opacity={0.8}/>
      <Path d="M0 596 C140 450 236 571 360 449 V800 H0Z" fill="#aadbd5" opacity={0.2}/>
    </Svg>
  </View>;
});

const buttonArt = {
  teal: require('./assets/conversation/hold-teal.png'),
  pearl: require('./assets/conversation/hold-pearl.png'),
};

function GlassFace({dark, language, destination, opacity}) {
  const inkColor = dark ? '#ffffff' : '#123f42';
  return <Animated.View pointerEvents="none" accessible={false} accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill,{opacity,backgroundColor:dark ? "#176c65" : "#edf6f3"}]}>
    {dark && <LinearGradient pointerEvents="none" colors={['#22d8c5','#087e78','#00645f']}
      locations={[0,0.46,1]} start={{x:0,y:0}} end={{x:0.88,y:1}} style={StyleSheet.absoluteFill} />}
    <Image accessible={false} fadeDuration={0} resizeMode="stretch"
      source={dark ? buttonArt.teal : buttonArt.pearl} style={[s.holdArtwork,{opacity:dark ? 0.16 : 0.22}]} />
    <View style={s.holdLabels}>
      <View style={s.holdTop}>
        <Text style={s.holdFlag}>{language.flag}</Text>
        <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
          <Rect x="9" y="2" width="6" height="13" rx="3" fill={inkColor}/>
          <Path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8" stroke={inkColor} strokeWidth="1.8" strokeLinecap="round"/>
        </Svg>
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}
        style={[s.holdLanguage,{color:inkColor}]}>{language.name}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}
        style={[s.holdDirection,{color:dark ? '#d5e9e5' : '#456660'}]}>{'\u2192 '}{destination.name}</Text>
    </View>
  </Animated.View>;
}

function SpeakerButton({language,destination,selected,held,disabled,onPressIn,onPressOut,reduceMotion}) {
  const [blend] = useState(() => new Animated.Value(selected ? 1 : 0));
  const [pressure] = useState(() => new Animated.Value(0));
  const [glow] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduceMotion) {
      pressure.setValue(held ? 1 : 0);
      glow.setValue(0);
      return;
    }
    const driver = {useNativeDriver:Platform.OS !== 'web', isInteraction:false};
    const press = held
      ? Animated.timing(pressure,{toValue:1,duration:95,easing:Easing.out(Easing.cubic),...driver})
      : Animated.spring(pressure,{toValue:0,stiffness:270,damping:21,mass:0.7,...driver});
    press.start();
    glow.setValue(0);
    const pulse = held && Animated.loop(Animated.sequence([
      Animated.timing(glow,{toValue:1,duration:700,easing:Easing.inOut(Easing.sin),...driver}),
      Animated.timing(glow,{toValue:0,duration:700,easing:Easing.inOut(Easing.sin),...driver}),
    ]));
    if (pulse) pulse.start();
    return () => {press.stop(); if (pulse) pulse.stop();};
  },[held,reduceMotion,pressure,glow]);
  const {fontScale} = useWindowDimensions();
  useEffect(() => {
    if (reduceMotion) {blend.setValue(selected ? 1 : 0); return;}
    const animation = Animated.timing(blend,{toValue:selected ? 1 : 0,duration:300,
      easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS !== 'web',isInteraction:false});
    animation.start();
    return () => animation.stop();
  },[selected,reduceMotion,blend]);
  return <Pressable accessibilityRole="button" accessibilityState={{disabled,selected}} disabled={disabled}
    accessibilityLabel={`Hold to translate ${language.name} to ${destination.name}`}
    onPressIn={onPressIn} onPressOut={onPressOut}
    style={[s.holdButton,{height:Math.max(100,Math.ceil(78*fontScale+22)),opacity:disabled ? 0.65 : 1}]}>
    <View pointerEvents="none" style={s.mintBase}/>
    <Animated.View pointerEvents="none" style={[s.glassClip,{transform:[
      {translateY:reduceMotion ? 0 : Animated.add(blend.interpolate({inputRange:[0,0.7,1],outputRange:[0,-2,0]}),
        Animated.multiply(pressure,5))},
      {scale:reduceMotion ? 1 : Animated.multiply(blend.interpolate({inputRange:[0,0.65,1],outputRange:[1,1.008,1]}),
        pressure.interpolate({inputRange:[0,1],outputRange:[1,0.955]}))}
    ]}]}>
      <GlassFace language={language} destination={destination} opacity={1} dark={false}/>
      <GlassFace language={language} destination={destination} opacity={blend} dark/>
      <Animated.View pointerEvents="none" style={[s.pressRim,{opacity:Animated.multiply(pressure,
        glow.interpolate({inputRange:[0,1],outputRange:[0.50,0.95]}))}]}/>
    </Animated.View>
  </Pressable>;
}

const waveSteps = Array.from({length:17}, (_,i) => i/16);
const waveHeights = [8,16,26,18,30,22,12,6];

const VoiceWave = React.memo(function VoiceWave({level,reduceMotion}) {
  const [phase] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(Animated.timing(phase,{toValue:1,duration:820,
      easing:Easing.linear,useNativeDriver:Platform.OS !== 'web',isInteraction:false}));
    loop.start();
    return () => { loop.stop(); phase.setValue(0); };
  },[phase,reduceMotion]);
  const bars = React.useMemo(() => waveHeights.map((_,i) => Animated.multiply(
    level.interpolate({inputRange:[0,1],outputRange:[0.18,1]}),
    phase.interpolate({inputRange:waveSteps,outputRange:waveSteps.map(t =>
      0.76 + 0.24*Math.cos(2*Math.PI*(t-i/8)))})
  )),[phase,level]);
  return <Animated.View pointerEvents="none" style={[s.voiceWave,{opacity:level.interpolate({
    inputRange:[0,0.03,0.15],outputRange:[0,0.35,1],extrapolate:'clamp'})}]}>
    {waveHeights.map((height,index) => <Animated.View key={index}
      style={{width:3,height,borderRadius:2,backgroundColor:index%3 === 0 ? '#47bcae' : '#008776',
        transform:[{scaleY:reduceMotion ? 0.7 : bars[index]}]}} />)}
  </Animated.View>;
});

function LiveCaption({captions, listening, reduceMotion}) {
  const draft = React.useSyncExternalStore(captions.subscribe, captions.read, captions.read);
  const scroll = useRef(null);
  const viewport = useRef(0);
  const hasWords = Boolean(draft.input || draft.suffix);
  const [reveal] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!hasWords || reduceMotion) { reveal.setValue(1); return; }
    reveal.setValue(0.8);
    const animation = Animated.timing(reveal,{toValue:1,duration:130,
      useNativeDriver:Platform.OS !== 'web',isInteraction:false});
    animation.start();
    return () => animation.stop();
  },[hasWords,reduceMotion,reveal]);
  return <ScrollView ref={scroll} style={{height:64,flexGrow:0}} showsVerticalScrollIndicator={false}
    onLayout={event => {viewport.current = event.nativeEvent.layout.height;}}
    onContentSizeChange={(_,next) => {
      if (viewport.current && next > viewport.current) scroll.current?.scrollToEnd({animated:!reduceMotion});
    }}>
    <Animated.Text style={[s.listeningTranscriptText,{opacity:reveal}]}>
      {draft.input || (!draft.suffix ? (listening ? 'Speak now' : 'Your words appear here') : '')}
      {Boolean(draft.suffix) && <Text style={{color:muted}}>{draft.input ? ' ' : ''}{draft.suffix}</Text>}
    </Animated.Text>
  </ScrollView>;
}

const MessageRow = React.memo(function MessageRow({item, speakTranslation, editOriginal}) {
  const isMe = item.fromFirst === true;
  return (
    <View
      key={item.id}
      style={[s.bubbleRow, isMe ? s.bubbleRowRight : s.bubbleRowLeft]}
    >
      <View style={[s.bubbleCard, isMe ? s.bubbleCardMe : s.bubbleCardPartner]}>
        {/* Speaker Label & Flag */}
        <View style={s.bubbleHeaderRow}>
          <View style={s.bubbleSpeakerTag}>
            <Text style={s.bubbleFlag}>{item.source?.flag || '◉'}</Text>
            <Text style={s.bubbleSpeakerText}>
              {item.interrupted ? 'Partial turn' : item.source ? item.source.name + ' → ' + item.target.name : 'Conversation turn'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Play audio translation"
            disabled={item.pending || !item.translatedText}
            onPress={() => speakTranslation(item.translatedText,item.target?.code)}
            style={({ pressed }) => [s.speakerBtn, pressed && { opacity: 0.6 }]}
          >
            <SvgIcon name="Speaker" size={17} color={isMe ? teal : '#006d64'} />
          </Pressable>
        </View>

        {item.engine && <Text style={s.bubbleSpeakerText}>{item.engine}</Text>}
        {/* Original Spoken Text */}
        <Text style={s.originalText}>{item.originalText}</Text>
        <Pressable accessibilityRole="button" disabled={item.pending} onPress={() => editOriginal(item)} hitSlop={6}>
          <Text style={{color:teal,paddingVertical:6}}>{item.failed ? 'Retry or edit' : item.pending ? '' : 'Edit original'}</Text>
        </Pressable>

        <View style={s.bubbleDivider} />

        {/* Translated Text */}
        <View style={s.translatedRow}>
          <Text style={s.translatedText}>{item.translatedText || (item.pending ? 'Translating…' : item.failed ? (item.failureReason || 'Translation interrupted. Retry this message.') : '')}</Text>
        </View>
      </View>
    </View>
  );
});

export default function ConversationScreen({
  source = POPULAR_LANGUAGES[0],
  target = POPULAR_LANGUAGES[1],
  onUpdateSource,
  onUpdateTarget,
  onBack,
  scale = 1,
  transitionAnim,

}) {
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const w = Platform.OS === 'web' ? Math.min(432, width) : width;

  // Active languages
  const [srcLang, setSrcLang] = useState(() => liveLanguage(source));
  const [tgtLang, setTgtLang] = useState(() => liveLanguage(target));

  const live = useLiveInterpreter(srcLang,tgtLang);
  const {messages, captions, status} = live;
  const isListening = status !== 'idle';
  const [languageSearch,setLanguageSearch] = useState('');
  const statusTitle = {idle:'Hold to speak', starting:'Opening microphone', listening:'Listening', finishing:'Finishing transcript', translating:'Translating'}[status];
  // Modal pickers
  const [pickerType, setPickerType] = useState(null); // 'source' | 'target'
  const [textInputVisible, setTextInputVisible] = useState(false);
  const [edit, setEdit] = useState(null);
  const [typedFirst, setTypedFirst] = useState(true);
  const [typedMessage, setTypedMessage] = useState('');

  // 3D Swap Animation
  const swapAnim = useState(() => new Animated.Value(0))[0];
  const [swapped, setSwapped] = useState(false);

  // Scroll View ref

  const scrollRef = useRef(null);
  const scrollPending = useRef(false);
  const playback = useRef(0);
  useEffect(() => {
    const stopPlayback = () => { playback.current++; Speech.stop().catch(() => {}); };
    const sub = AppState.addEventListener('change', state => { if(state==='background') stopPlayback(); });
    return () => { sub.remove(); stopPlayback(); };
  }, []);
  useEffect(() => { scrollPending.current = true; }, [messages.length, status]);
  // Handle hardware back on Android
  useEffect(() => {
    const onBackPress = () => {
      if (onBack) {
        onBack();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [onBack]);

  // Handle Swap
  const handleSwap = () => {
    live.stop();
    Animated.spring(swapAnim, {
      toValue: swapped ? 0 : 1,
      friction: 5,
      tension: 90,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
    setSwapped(!swapped);

    const prevSrc = srcLang;
    const prevTgt = tgtLang;
    setSrcLang(prevTgt);
    setTgtLang(prevSrc);
    if (onUpdateSource) onUpdateSource(prevTgt);
    if (onUpdateTarget) onUpdateTarget(prevSrc);
  };

  const swapRotation = swapAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  // Mic slide-down transition interpolations
  const bottomCardTranslateY = transitionAnim
    ? transitionAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [120, 0],
      })
    : 0;

  const bottomCardOpacity = transitionAnim
    ? transitionAnim.interpolate({
        inputRange: [0.3, 0.75],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      })
    : 1;

  const bottomSubControlsOpacity = transitionAnim
    ? transitionAnim.interpolate({
        inputRange: [0.7, 1],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      })
    : 1;

  const headerTranslateY = transitionAnim
    ? transitionAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-35, 0],
      })
    : 0;

  const headerOpacity = transitionAnim
    ? transitionAnim.interpolate({
        inputRange: [0.35, 0.85],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      })
    : 1;

  const chatFeedOpacity = transitionAnim
    ? transitionAnim.interpolate({
        inputRange: [0.45, 0.95],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      })
    : 1;

  const chatFeedTranslateY = transitionAnim
    ? transitionAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [35, 0],
      })
    : 0;

  // Play Speech Voice
  const speakTranslation = React.useCallback(async (text, language) => {
    live.stop();
    const request = ++playback.current;
    try {
      await Speech.stop();
      if (request !== playback.current) return;
      await Speech.speak(text, {
        language,
        pitch: 1.0,
        rate: 0.95,
      });
    } catch (err) {
      console.warn('Speech playback error:', err);
    }
  }, [live.stop]);
  const editOriginal = React.useCallback(item => {
    live.stop();
    setEdit(item);
    setTypedMessage(item.originalText);
    setTextInputVisible(true);
  }, [live.stop]);
  const renderMessage = React.useCallback(({item}) => (
    <MessageRow item={item} speakTranslation={speakTranslation} editOriginal={editOriginal} />
  ), [speakTranslation, editOriginal]);
  const [reduceMotion,setReduceMotion] = useState(true);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => {if (mounted) setReduceMotion(value);}).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);
    return () => {mounted = false; sub.remove();};
  }, []);
  const holdingMic = useRef(null);
  const [speakerCode,setSpeakerCode] = useState(srcLang.code);
  const selectedCode = speakerCode === tgtLang.code ? tgtLang.code : srcLang.code;
  useEffect(() => {
    if (status === 'idle') holdingMic.current = null;
  }, [status]);
  const handleSendTyped = () => {
    if (typedMessage.trim() && live.start(typedFirst,typedMessage.trim(),edit)) {
      setTextInputVisible(false);
      setTypedMessage('');
    }
  };

  const clearMessages = () => {
    live.clear();
    playback.current++;
    scrollPending.current = false;

    Speech.stop().catch(() => {});
  };

  const sOrb = Math.round(86 * scale);

  return (
    <View style={[s.container, { backgroundColor: '#e1f6ef' }]}>
      <ConversationBackdrop />
      <View style={{ width: w, flex: 1, paddingTop: inset.top }}>
        {/* ========================================================================= */}
        {/* TOP BAR & HEADER + LANGUAGE BAR (ANIMATED)                                */}
        {/* ========================================================================= */}
        <Animated.View style={{ transform: [{ translateY: headerTranslateY }], opacity: headerOpacity }}>
          <View style={s.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Translate"
              onPress={onBack}
              style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.6 }]}
            >
              <SvgIcon name="ChevronLeft" size={24} color={ink} />
            </Pressable>

            <View style={{ alignItems: 'center' }}>
              <Text style={[s.topTitle, { fontSize: Math.round(18 * scale) }]}>Conversation</Text>
              <ModeBadge/>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear Conversation"
              onPress={clearMessages}
              style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.6 }]}
            >
              <SvgIcon name="Trash" size={20} color={muted} />
            </Pressable>
          </View>

          {/* TOP LANGUAGE TRANSLATION BUTTON / SELECTOR */}
          <View style={s.langCardWrapper}>
            <View style={s.langCard}>
              {/* Source Language Pill */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Select source language, ${srcLang.name}`}
                onPress={() => {live.stop(); setLanguageSearch(''); setPickerType('source');}}
                style={({ pressed }) => [s.langPill, pressed && s.langPillPressed]}
              >
                <Text style={s.langFlag}>{srcLang.flag}</Text>
                <Text numberOfLines={1} style={s.langName}>
                  {srcLang.name}
                </Text>
                <Text style={s.langChevron}>⌄</Text>
              </Pressable>

              {/* 3D Swap Button */}
              <ThreeDSwapButton onPress={handleSwap} size={Math.round(30 * scale)} rotation={swapRotation} />

              {/* Target Language Pill */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Select target language, ${tgtLang.name}`}
                onPress={() => {live.stop(); setLanguageSearch(''); setPickerType('target');}}
                style={({ pressed }) => [s.langPill, pressed && s.langPillPressed]}
              >
                <Text style={s.langFlag}>{tgtLang.flag}</Text>
                <Text numberOfLines={1} style={s.langName}>
                  {tgtLang.name}
                </Text>
                <Text style={s.langChevron}>⌄</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>

        {/* ========================================================================= */}
        {/* CONVERSATION MESSAGE STREAM (ANIMATED)                                    */}
        {/* ========================================================================= */}
        <Animated.View style={{ flex: 1, opacity: chatFeedOpacity, transform: [{ translateY: chatFeedTranslateY }] }}>
          <FlatList
            ref={scrollRef}
            data={messages}
            keyExtractor={message => message.id}
            initialNumToRender={6}
            windowSize={7}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => {
              if (scrollPending.current) {
                scrollPending.current = false;
                scrollRef.current?.scrollToEnd({ animated: true });
              }
            }}
            ListEmptyComponent={!isListening && (
              <View style={s.emptyStateWrap}>
                <ConversationMark />
                <Text style={s.emptyTitle}>Start Your Conversation</Text>
                <Text style={s.emptySub}>
                  Hold your language button, speak, then release to hear the translation.
                </Text>
              </View>
            )}
            renderItem={renderMessage}
          />
        </Animated.View>

        {/* ========================================================================= */}
        {/* BOTTOM SECTION: 3D MIC AT BOTTOM & CONTROLS (FLUID ANIMATED GLIDE)        */}
        {/* ========================================================================= */}
        <Animated.View
          style={[
            s.bottomMicArea,
            {
              backgroundColor: '#ffffff',
              borderColor: '#e0f1ee',
              paddingBottom: Math.max(16, inset.bottom),
              transform: [{ translateY: bottomCardTranslateY }],
              opacity: bottomCardOpacity,
            },
          ]}
        >
          <View style={s.activeListeningCard}>
              <View style={{flex:1}}>
                <Text style={s.activeListeningTitle}>{status === 'idle' ? 'Transcript' : statusTitle}</Text>
                <LiveCaption captions={captions} reduceMotion={reduceMotion} listening={status === 'listening'} />
              </View>
              <View style={{width:50,alignItems:'center'}}>
                {status === 'listening' && <VoiceWave level={live.level} reduceMotion={reduceMotion} />}
              </View>
          </View>
          {!!live.error && <Text accessibilityLiveRegion="polite" style={{color:'#814126',textAlign:'center',padding:8}}>{live.error}</Text>}
          <View style={{flexDirection:'row', gap:10, paddingVertical:3}}>
            {[srcLang,tgtLang].map((lang,index) => {
              const other = index === 0 ? tgtLang : srcLang;
              const selected = lang.code === selectedCode;
              const blocked = status === 'finishing' || !live.canRecord;
              return <SpeakerButton key={index} language={lang} destination={other}
                selected={selected} held={holdingMic.current === index && (status === 'starting' || status === 'listening')}
                disabled={blocked} reduceMotion={reduceMotion}
                onPressIn={() => {
                  if (holdingMic.current !== null) return;
                  playback.current++;
                  if (live.start(index === 0)) {
                    if (Platform.OS === 'android') Vibration.vibrate(35);
                    holdingMic.current = index;
                    setSpeakerCode(lang.code);
                  }
                }}
                onPressOut={() => {
                  if (holdingMic.current === index) { holdingMic.current = null; live.finishTurn(); }
                }}
              />;
            })}
          </View>
          <Animated.View style={[s.micFooterRow, { opacity: bottomSubControlsOpacity }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Type translation"
              onPress={() => {live.stop(); setEdit(null); setTypedFirst(true); setTypedMessage(''); setTextInputVisible(true);}}
              style={({ pressed }) => [s.actionCircleBtn, pressed && { opacity: 0.6 }]}
            >
              <SvgIcon name="Keyboard" size={20} color={teal} />
            </Pressable>

            <View style={{ alignItems: 'center' }}>
              <Text style={s.micStatusTitle}>
                {statusTitle}
              </Text>
              <Text style={s.micStatusSub}>
                {status === 'listening' ? 'Release to translate' : status === 'idle' ? 'Hold your language button' : ''}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle voice playback"
              onPress={live.toggleMute}
              style={({ pressed }) => [s.actionCircleBtn, !live.muted && s.actionCircleActive, pressed && { opacity: 0.6 }]}
            >
              <SvgIcon name="AutoPlayOn" size={20} color={!live.muted ? '#ffffff' : muted} />
            </Pressable>
          </Animated.View>
        </Animated.View>

        {/* Modal Language Selector */}
        <Modal
          visible={Boolean(pickerType)}
          transparent
          animationType="fade"
          onRequestClose={() => setPickerType(null)}
        >
          <View style={s.modalOverlay}>
            <View style={[s.modalSheet, { width: w, maxHeight: '72%', paddingBottom: Math.max(22, inset.bottom) }]}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>
                  {pickerType === 'source' ? 'Select Spoken Language' : 'Select Target Language'}
                </Text>
                <Pressable onPress={() => setPickerType(null)} style={s.modalCloseBtn}>
                  <Text style={s.modalCloseText}>✕</Text>
                </Pressable>
              </View>

              <TextInput placeholder="Search languages" accessibilityLabel="Search languages" value={languageSearch} onChangeText={setLanguageSearch} style={s.textInputField}/>
              <FlatList
                keyboardShouldPersistTaps="handled"
                keyExtractor={item => item.code}
                data={pickerType ? LIVE_LANGUAGES.filter(item => (item.name+' '+(item.native || '')+' '+item.code).toLowerCase().includes(languageSearch.trim().toLowerCase())) : []}
                renderItem={({ item }) => {
                  const isSelected =
                    pickerType === 'source' ? srcLang.code === item.code : tgtLang.code === item.code;
                  return (
                    <Pressable
                      key={item.code}
                      onPress={() => {
                        if (pickerType === 'source') {
                          if (item.code === tgtLang.code) {setTgtLang(srcLang); onUpdateTarget?.(srcLang); }
                          setSrcLang(item);
                          if (onUpdateSource) onUpdateSource(item);
                        } else {
                          if (item.code === srcLang.code) {setSrcLang(tgtLang); onUpdateSource?.(tgtLang); }
                          setTgtLang(item);
                          if (onUpdateTarget) onUpdateTarget(item);
                        }
                        setPickerType(null);
                      }}
                      style={s.pickerItem}
                    >
                      <Text style={s.pickerItemText}>
                        {item.flag}   {item.name} {item.native ? `(${item.native})` : ''}
                      </Text>
                      {isSelected && <SvgIcon name="Check" size={18} color={teal} />}
                    </Pressable>
                  );
                }}
              />
            </View>
          </View>
        </Modal>

        {/* Text Input Modal Fallback */}
        <Modal
          visible={textInputVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setTextInputVisible(false)}
        >
          <View style={s.modalOverlay}>
            <View style={[s.textInputCard, { width: Math.min(w * 0.9, 360) }]}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>{edit ? 'Edit original' : 'Type a message'}</Text>
                <Pressable onPress={() => setTextInputVisible(false)} style={s.modalCloseBtn}>
                  <Text style={s.modalCloseText}>✕</Text>
                </Pressable>
              </View>

              {!edit && <Pressable onPress={() => setTypedFirst(!typedFirst)}><Text style={{color:teal,paddingVertical:10}}>{typedFirst ? srcLang.name : tgtLang.name} {'\u2192'} {typedFirst ? tgtLang.name : srcLang.name} {'\u21c4'}</Text></Pressable>}
              <TextInput
                placeholder={`Type in ${edit?.source.name || (typedFirst ? srcLang.name : tgtLang.name)}`}
                placeholderTextColor="#8aa6ac"
                value={typedMessage}
                onChangeText={setTypedMessage}
                style={s.textInputField}
                multiline
                autoFocus
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Translate and Send"
                onPress={handleSendTyped}
                style={s.sendTypedBtn}
              >
                <Text style={s.sendTypedText}>Translate & Speak</Text>
                <SvgIcon name="Send" size={16} color="#ffffff" />
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', backgroundColor: 'transparent' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  topTitle: { fontWeight: '800', color: ink, letterSpacing: -0.5 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },

  // Top Language Translation Card
  langCardWrapper: { paddingHorizontal: 16, paddingBottom: 6 },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: '#e1f2ef',
    shadowColor: '#0a3d38',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  langPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    paddingHorizontal: 10,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dff1ee',
  },
  langPillPressed: { backgroundColor: '#f0fcfb', borderColor: '#78dfd4' },
  langFlag: { fontSize: 18, marginRight: 6 },
  langName: { flex: 1, fontSize: 13, fontWeight: '700', color: ink },
  langChevron: { fontSize: 14, color: '#57787f', fontWeight: '700' },

  // Conversation Dialogue Messages
  scrollContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 14, flexGrow: 1 },
  emptyStateWrap: { alignItems: 'center', justifyContent: 'center', flexGrow: 1, paddingVertical: 14, paddingHorizontal: 24, gap: 8 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: ink },
  emptySub: { fontSize: 13, color: muted, textAlign: 'center', lineHeight: 19 },

  bubbleRow: { flexDirection: 'row', width: '100%' },
  bubbleRowRight: { justifyContent: 'flex-end' },
  bubbleRowLeft: { justifyContent: 'flex-start' },

  bubbleCard: {
    maxWidth: '86%',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    shadowColor: '#0a3d38',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    gap: 6,
  },
  bubbleCardMe: { backgroundColor: '#ffffff', borderColor: '#c8e7df', borderBottomRightRadius:7 },
  bubbleCardPartner: { backgroundColor: '#e9f8f4', borderColor: '#b7ded4', borderBottomLeftRadius:7 },

  bubbleHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bubbleSpeakerTag: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bubbleFlag: { fontSize: 15 },
  bubbleSpeakerText: { fontSize: 11.5, fontWeight: '700', color: '#50757b' },
  speakerBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#e8f7f4', alignItems: 'center', justifyContent: 'center' },

  originalText: { fontSize: 14.5, fontWeight: '500', color: '#335056', lineHeight: 21 },
  bubbleDivider: { height: 1, backgroundColor: '#eaf4f2', marginVertical: 2 },
  translatedRow: { flexDirection: 'row', alignItems: 'center' },
  translatedText: { fontSize: 15.5, fontWeight: '750', color: '#00655d', lineHeight: 22 },

  // Active Listening Card
  activeListeningCard: {
    flexDirection:'row',alignItems:'center',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#a6dfd5',
    shadowColor: '#00baa8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
    gap: 6,
  },
  voiceWave: {width:50,height:32,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:2},
  holdButton: {flex:1,minWidth:0},
  pressRim: {position:'absolute',top:3,left:3,right:3,bottom:3,borderRadius:21,borderWidth:1,borderColor:'#b4ded5'},
  mintBase: {position:'absolute',top:5,bottom:1,left:3,right:3,borderRadius:23,backgroundColor:'#d1e5df'},
  glassClip: {position:'absolute',top:1,bottom:4,left:1,right:1,borderRadius:23,overflow:'hidden'},
  // Sample only the glass face: the generated bitmap has a baked shadow below its rim.
  holdArtwork: {position:'absolute',top:'-5%',left:'-2.5%',width:'105%',height:'123%'},
  holdLabels: {position:'absolute',top:0,bottom:0,left:0,right:0,
    alignItems:'stretch',justifyContent:'center',paddingHorizontal:18,paddingBottom:2},
  holdTop: {flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:5},
  holdFlag: {fontSize:17,includeFontPadding:false},
  holdLanguage: {fontSize:16,fontWeight:'700',textAlign:'left',includeFontPadding:false},
  holdDirection: {fontSize:12,marginTop:2,textAlign:'left',includeFontPadding:false},
  activeListeningTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pulseRecordingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00cbb7' },
  activeListeningTitle: { fontSize: 13, fontWeight: '700', color: teal },
  listeningTranscriptText: { fontSize: 15, fontWeight: '600', color: ink },
  listeningTranslationText: { fontSize: 14, fontWeight: '500', color: '#007066', fontStyle: 'italic' },

  // Quick Prompts Bar
  quickPromptsBar: { paddingVertical: 6 },
  promptChip: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#dff1ee',
  },
  promptChipPressed: { backgroundColor: '#e2f7f4' },
  promptChipText: { fontSize: 12, fontWeight: '700', color: ink },

  // Bottom 3D Mic Section
  bottomMicArea: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderColor: '#e0f1ee',
    shadowColor: '#0a3c39',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 6,
    gap: 12,
  },

  micRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 4 },
  micSphere: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },

  micFooterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  actionCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#edf8f5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dceee9',
  },
  actionCircleActive: { backgroundColor: teal, borderColor: teal },
  micStatusTitle: { fontSize: 15, fontWeight: '800', color: ink },
  micStatusSub: { fontSize: 11, fontWeight: '500', color: muted, marginTop: 1 },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(10,35,38,0.42)', alignItems: 'center', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 12,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 8 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: ink },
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

  textInputCard: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 18,
    gap: 12,
    alignSelf: 'center',
    marginVertical: 'auto',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 6,
  },
  textInputField: {
    backgroundColor: '#f6fbf9',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#d7ece6',
    padding: 14,
    fontSize: 14.5,
    color: ink,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  sendTypedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#006d64',
    paddingVertical: 12,
    borderRadius: 16,
  },
  sendTypedText: { color: '#ffffff', fontSize: 14, fontWeight: '750' },
});
