import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {requireOptionalNativeModule} from 'expo';
import useOfflinePreference from './useOfflinePreference';

const api = requireOptionalNativeModule('BubbleLive');
export default function CameraTranslate({target,languages}) {
  const [language,setLanguage] = useState(target);
  const [choosing,setChoosing] = useState(false);
  const [search,setSearch] = useState('');
  const forced = useOfflinePreference();
  const [disconnected,setDisconnected] = useState(() => api?.isOffline?.() ?? false);
  const [phase,setPhase] = useState('');
  const [photo,setPhoto] = useState('');
  const [answer,setAnswer] = useState(null);
  const [error,setError] = useState('');
  const alive = useRef(true), locked = useRef(false);
  useEffect(() => {
    alive.current = true;
    const timer = setInterval(() => setDisconnected(api?.isOffline?.() ?? false),2000);
    return () => {alive.current = false; clearInterval(timer);};
  },[]);
  async function capture(reuse = false, destination = language) {
    if (locked.current || forced !== false) return;
    if (api.isOffline()) {setDisconnected(true);return;}
    locked.current = true; setError('');
    try {
      let uri = reuse ? photo : '';
      if (!uri) {
        setPhase('Opening camera…');
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!alive.current) return;
        if (!permission.granted) {setError('Allow camera access in Android settings to photograph text.');return;}
        const shot = await ImagePicker.launchCameraAsync({mediaTypes:['images'],quality:0.85});
        if (!alive.current || shot.canceled) return;
        uri = shot.assets[0].uri;
        setPhoto(uri);
      }
      setAnswer(null);
      if (api.isOffline()) {setDisconnected(true);return;}
      setPhase('Reading and translating…');
      const result = await api.translateCameraPhoto(uri,destination.name);
      if (alive.current) setAnswer(result);
    } catch {
      if (alive.current) setError('Could not translate this photo. Check your connection and try again.');
    } finally {
      locked.current = false;
      if (alive.current) setPhase('');
    }
  }
  if (forced || disconnected) return <Text style={s.body}>Camera translation is unavailable offline.</Text>;
  if (!api?.translateCameraPhoto) return <Text style={s.body}>Install the updated Bubble Android build to use camera translation.</Text>;
  return <View style={{gap:12,paddingVertical:10}}>
    <Pressable accessibilityRole="button" accessibilityLabel={'Choose translation language, '+language.name} disabled={!!phase}
      onPress={() => {setSearch('');setChoosing(!choosing);}} style={{backgroundColor:'#def3ef',padding:12,borderRadius:12}}>
      <Text style={s.label}>Translate to · {language.name} ▾</Text>
    </Pressable>
    {choosing ? <View style={{gap:4}}>
      <TextInput placeholder="Search languages" accessibilityLabel="Search languages" value={search} onChangeText={setSearch} style={{padding:10,backgroundColor:'white'}}/>
      {languages.filter(item => [item.name,item.native,item.code].some(value => value?.toLowerCase().includes(search.trim().toLowerCase()))).map(item =>
        <Pressable key={item.code} accessibilityRole="button" onPress={() => {
          setChoosing(false);setLanguage(item);
          if (photo && item.code !== language.code) capture(true,item);
        }} style={{padding:10}}><Text style={s.body}>{item.name}</Text></Pressable>)}
    </View> : <>
    <Text style={s.body}>Photograph a menu, sign, or label. Bubble sends the photo to Gemini and translates its text into {language.name}.</Text>
    {!!photo && <Image source={{uri:photo}} resizeMode="contain" style={{height:130,width:'100%'}}/>}
    {!!phase && <View accessibilityLiveRegion="polite"><ActivityIndicator color="#007c74"/><Text style={s.body}>{phase}</Text></View>}
    {answer && (answer.original ? <View style={{gap:6}}>
      <Text style={s.label}>{language.name}</Text><Text selectable style={s.output}>{answer.translation}</Text>
      <Text style={s.label}>Original text</Text><Text selectable style={s.body}>{answer.original}</Text>
    </View> : <Text style={s.output}>No readable text found.</Text>)}
    {!!error && <Text accessibilityLiveRegion="polite" style={s.body}>{error}</Text>}
    {!!error && !!photo && <Pressable accessibilityRole="button" disabled={!!phase} onPress={() => capture(true)} style={{padding:12}}><Text style={s.label}>Retry this photo</Text></Pressable>}
    <Pressable accessibilityRole="button" disabled={!!phase || forced === null} onPress={() => capture()}
      style={{backgroundColor:'#007c74',opacity:phase ? 0.6 : 1,borderRadius:14,padding:14}}>
      <Text style={{color:'white',fontWeight:'700',textAlign:'center'}}>{photo ? 'Take another photo' : 'Take photo'}</Text>
    </Pressable>
    </>}
  </View>;
}
const s = StyleSheet.create({body:{color:'#355a5b',lineHeight:21},label:{fontWeight:'700',color:'#39716e'},output:{color:'#104e49',fontSize:18}});
