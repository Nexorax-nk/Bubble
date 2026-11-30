import {requireOptionalNativeModule} from 'expo';
import {TextInput} from 'react-native';
import {readLocalSession, saveLocalProfile} from './localSession';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, Image, BackHandler, Platform, Pressable,
  ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as Paint, Path, Stop } from 'react-native-svg';
import { useInterpreterStartup } from './useLiveInterpreter';

const pages = [
  { art: require('./assets/onboarding/translate.webp'), title: 'Translate Anywhere', copy: 'Speak, type, or scan to\ncommunicate in any language.' },
  { art: require('./assets/onboarding/voice.webp'), title: 'Real-Time Voice\nTranslation', copy: 'Have a natural conversation\nacross languages.' },
  { art: require('./assets/onboarding/travel.webp'), title: 'Your Travel Companion', copy: 'Perfect for shopping, dining,\nasking directions, and more.' },
];

function Waves() {
  return <View pointerEvents="none" style={s.waves}>
    <Svg width="100%" height="100%" viewBox="0 0 360 320" preserveAspectRatio="none">
      <Defs>
        <Paint id="water" x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor="#9ce9e7"/><Stop offset="1" stopColor="#daf8f8"/>
        </Paint>
        <Paint id="crest" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#66d9d4"/><Stop offset="1" stopColor="#d8f8f8"/>
        </Paint>
      </Defs>
      <Path d="M0 98 C72 89 97 167 184 148 C276 132 317 38 360 0 V320 H0Z" fill="url(#water)"/>
      <Path d="M0 126 C124 76 161 217 360 161 V320 H0Z" fill="#dcf8f7" opacity=".85"/>
      <Path d="M0 178 Q94 130 189 193 Q66 156 0 274Z" fill="url(#crest)"/>
      <Path d="M173 320 Q250 211 360 238 V320Z" fill="#a5e9e7"/>
    </Svg>
  </View>;
}

function Screens() {
  const [step, setStep] = useState(-1);
  const [initialPair,setInitialPair] = useState(null);
  const [error,setError] = useState('');
  const [attempt,setAttempt] = useState(0);
  const [saving,setSaving] = useState(false);
  const writing = useRef(false);
  const [userProfile, setUserProfile] = useState(null);
  const { width, height } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const w = Platform.OS === 'web' ? Math.min(width, 432) : width;
  const unit = Math.min(w / 360, 1.28);
  const canvasHeight = Math.max(height, 590 * unit + inset.bottom);
  const page = pages[step];
  const reveal = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!page) return;
    reveal.setValue(0);
    const entrance = Animated.timing(reveal, { toValue: 1, duration: 300, useNativeDriver: Platform.OS !== 'web' });
    entrance.start();
    return () => entrance.stop();
  }, [page, reveal]);

  useEffect(() => {
    if (step !== -1) return;
    let active = true;
    setError('');
    Promise.all([readLocalSession(), new Promise(resolve => setTimeout(resolve,650))])
      .then(([session]) => {
        if (!active) return;
        setUserProfile(session.profile);
        setInitialPair(session.pair);
        setStep(session.profile ? 4 : 0);
      }).catch(() => { if (active) setError('Could not open your saved profile.'); });
    return () => { active = false; };
  }, [step,attempt]);

  async function complete(profile) {
    if (writing.current) return;
    writing.current = true;
    setSaving(true);
    setError('');
    try {
      await saveLocalProfile(profile);
      setUserProfile(profile);
      setStep(4);
    } catch {
      setError('Could not save your profile on this device. Please try again.');
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (writing.current) return true;
      if (step <= 0 || step === 4) return false;
      setStep(step - 1);
      return true;
    });
    return () => sub.remove();
  }, [step]);

  if (step === 4) {
    const TranslatorHome = require('./TranslatorHome').default;
    return <TranslatorHome profile={userProfile} initialPair={initialPair} />;
  }

  // Step 3 is Profile Setup
  if (step === 3) {
    const ProfileSetup = require('./ProfileSetup').default;
    return (
      <View style={s.outer}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        <ProfileSetup
          onComplete={complete} saving={saving} error={error}
          onSkip={() => complete({fullName:'Traveler'})}
          onBack={() => {if (!writing.current) {setError('');setStep(2);}}}
        />
      </View>
    );
  }

  return <View style={s.outer}>
    <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent/>
    <ScrollView style={{ width: w }} contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
      <LinearGradient colors={['#f1f9fa', '#f9fcfc', '#e4f6f6']} style={[s.panel, { minHeight: canvasHeight }]}>
        {!page ? <>
          <Waves/>
          <View style={[s.middle, { top: '27%' }]}>
            <Image source={require("./assets/onboarding/bubble.webp")} resizeMode="contain" style={{width:148*unit,height:129*unit}}/>
            <Text style={[s.heading, { fontSize: 58*unit, letterSpacing: -2.6*unit }]}>Bubble</Text>
            <Text style={[s.slogan, { fontSize: 24*unit, marginTop: 17*unit }]}>Break language barriers{'\n'}instantly.</Text>
          </View>
          {error ? <Pressable onPress={() => setAttempt(v => v+1)} style={[s.loader,{bottom:inset.bottom+24}]}>
            <Text>{error} Tap to retry.</Text>
          </Pressable> : <ActivityIndicator accessibilityLabel="Loading Bubble" color="#00a99e" style={[s.loader, { bottom: Math.max(inset.bottom+12, canvasHeight*.08) }]}/>}
        </> : <>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setStep(3)} style={[s.skip, { marginTop: inset.top + 12, marginRight: 26*unit }]}>
            <Text style={[s.skipText, { fontSize: 17*unit }]}>Skip</Text>
          </Pressable>
          <Animated.View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 20, opacity: reveal, transform: [{ translateX: reveal.interpolate({inputRange:[0,1],outputRange:[16,0]}) }] }}>
            <Image source={page.art} resizeMode="contain" style={{width:w*.91,height:canvasHeight*.34}}/>
            <Text accessibilityRole="header" style={[s.heading, { marginTop: canvasHeight*.016, fontSize: 29*unit, lineHeight: 34*unit }]}>{page.title}</Text>
            <Text style={[s.copy, { fontSize: 21*unit, lineHeight: 30*unit, marginTop: 24*unit }]}>{page.copy}</Text>
          </Animated.View>
          <View style={[s.footer, { paddingBottom: inset.bottom+24, paddingHorizontal: 22*unit }]}>
            <View accessible accessibilityLabel={`Page ${step+1} of 3`} style={[s.dots, { marginBottom: 20 }]}>
              {pages.map((p,i) => <View key={p.title} style={[s.dot, { width: 10*unit, height: 10*unit, backgroundColor: i === step ? '#039b90' : '#78d4d7' }]}/>)}
            </View>
            <Pressable accessibilityRole="button" onPress={() => step === 2 ? setStep(3) : setStep(step+1)} style={({pressed}) => ({opacity: pressed ? .84 : 1})}>
              <LinearGradient colors={['#26b8ac','#009689','#007a72']} style={[s.button, { height: 60*unit }]}>
                <Text style={[s.buttonText, { fontSize: 23*unit }]}>{step === 2 ? 'Get Started' : 'Next'}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </>}
      </LinearGradient>
    </ScrollView>

  </View>;
}

function BubbleApp() {
  useInterpreterStartup();
  return <SafeAreaProvider><Screens/></SafeAreaProvider>;
}

const s = StyleSheet.create({
  outer:{flex:1,alignItems:'center',backgroundColor:'#d9eeee'},
  panel:{flex:1,position:'relative',overflow:'hidden'},
  middle:{position:'absolute',width:'100%',alignItems:'center'},
  heading:{fontWeight:'800',color:'#080d16',textAlign:'center',letterSpacing:-.85},
  slogan:{fontWeight:'500',color:'#10161c',textAlign:'center'},
  copy:{color:'#101820',textAlign:'center'},
  waves:{position:'absolute',bottom:0,height:'37%',width:'100%'},
  loader:{position:'absolute',alignSelf:'center'},
  skip:{alignSelf:'flex-end',zIndex:1,minHeight:44,minWidth:44,alignItems:'flex-end',justifyContent:'center'},
  skipText:{fontWeight:'700',color:'#101820'},
  footer:{width:'100%'},
  dots:{flexDirection:'row',justifyContent:'center',gap:10},
  dot:{borderRadius:20},
  button:{borderRadius:100,alignItems:'center',justifyContent:'center'},
  buttonText:{color:'white',fontWeight:'600',fontSize:18},
  overlay:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(3,38,39,.35)'},
  dialog:{backgroundColor:'#f4fbfb',borderRadius:22,padding:24,gap:18,alignItems:'center'},
  restart:{backgroundColor:'#008b80',borderRadius:30,alignItems:'center',paddingVertical:14,width:'100%'},
  profileAvatarWrap:{alignItems:'center',marginBottom:4},
  dialogAvatar:{width:68,height:68,borderRadius:34,overflow:'hidden',borderWidth:2.5,borderColor:'#ffffff'},
  dialogAvatarText:{fontSize:26,fontWeight:'800',color:'#ffffff'},
  dialogSub:{fontSize:13,color:'#4f7070',textAlign:'center'},
  profileSummaryCard:{backgroundColor:'#ffffff',borderRadius:16,padding:14,width:'100%',gap:10,borderWidth:1,borderColor:'#d4efec'},
  summaryRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  summaryLabel:{fontSize:13,color:'#618585',fontWeight:'600'},
  summaryVal:{fontSize:14,color:'#092325',fontWeight:'700'},
});


const judgeBridge = requireOptionalNativeModule('BubbleLive');
export default function App() {
  const [locked,setLocked] = useState(() => !!judgeBridge?.needsJudgeAccess?.());
  const [code,setCode] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  if (!locked) return <BubbleApp/>;
  async function verify() {
    if (busy) return;
    setBusy(true);
    try { await judgeBridge.verifyJudgeAccess(code.trim()); setCode(''); setLocked(false); }
    catch { setError('Check your internet connection and paste the registered judge code again.'); }
    finally { setBusy(false); }
  }
  return <View style={{flex:1,justifyContent:'center',padding:28,backgroundColor:'#e3f8f7',gap:16}}>
    <Text style={{fontSize:30,fontWeight:'700'}}>Bubble judge access</Text>
    <Text>Connect to the internet and paste the code from your private judging instructions.</Text>
    <TextInput accessibilityLabel="Judge access code" secureTextEntry autoCapitalize="none" autoCorrect={false} value={code} onChangeText={setCode} style={{backgroundColor:'white',padding:14,borderRadius:12}}/>
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    <Pressable disabled={busy || !code.trim()} onPress={verify} style={{backgroundColor:'#006e68',padding:16,borderRadius:12}}><Text style={{color:'white'}}>{busy ? 'Checking…' : 'Open Bubble'}</Text></Pressable>
  </View>;
}
