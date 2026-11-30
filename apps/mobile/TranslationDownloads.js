import React,{useEffect,useRef,useState} from 'react';
import {Alert,SectionList,Pressable,Text,TextInput,View} from 'react-native';
import {requireOptionalNativeModule} from 'expo';

import {LinearGradient} from 'expo-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const downloaded = row => row.state === 'installed' || row.speech === 'ready';
const api = requireOptionalNativeModule('BubbleLive');
export default function TranslationDownloads() {
  const inset = useSafeAreaInsets();
  const [rows,setRows] = useState(null);
  const [search,setSearch] = useState('');
  const [busy,setBusy] = useState('');
  const [progress,setProgress] = useState(null);
  const [error,setError] = useState('');
  const mounted = useRef(false), locked = useRef(false);
  async function refresh() {
    if (!api?.translationPacks) throw new Error('Install the updated Android build to manage translation models.');
    const list = await api.translationPacks();
    if (mounted.current) setRows(list);
  }
  useEffect(() => {
    mounted.current = true;
    refresh().catch(e => mounted.current && setError(e.message));
    const sub = api?.setupLanguage && api.addListener('packProgress',setProgress);
    return () => { mounted.current = false; sub?.remove(); };
  },[]);
  async function change(item, remove) {
    if (locked.current) return;
    locked.current = true; setBusy(item.code); setProgress(null); setError('');
    try {
      if (!api?.setupLanguage) throw new Error('Install the updated Android build to prepare offline audio.');
      await api.setupLanguage(item.code,remove);
    }
    catch(e) { if (mounted.current) setError(e.message || 'Download failed. Check your connection and retry.'); }
    finally { await refresh().catch(() => {}); locked.current = false; if (mounted.current) setBusy(''); }
  }
  const query = search.trim().toLowerCase();
  const matches = (rows || []).filter(row => row.name.toLowerCase().includes(query) || row.code === query);
  const sections = [
    {title:'Downloaded',data:matches.filter(downloaded)},
    {title:'Included',data:matches.filter(row => !downloaded(row) && row.state === 'included')},
    {title:'Available to download',data:matches.filter(row => !downloaded(row) && row.state !== 'included')},
  ].filter(section => section.data.length);
  return <View style={{flex:1,paddingHorizontal:16,paddingTop:12,gap:10}}>
    <LinearGradient colors={['#00796f','#009d90','#25b7a9']} start={{x:0,y:0}} end={{x:1,y:1}}
      style={{borderRadius:20,padding:16,gap:4}}>
      <Text style={{color:'white',fontSize:21,fontWeight:'700'}}>Offline translation</Text>
      <Text style={{color:'white'}}>Prepare both languages before your trip.</Text>
    </LinearGradient>
    <TextInput accessibilityLabel="Search translation languages" placeholder="Search languages…" placeholderTextColor="#547373"
      value={search} onChangeText={setSearch} autoCorrect={false} style={{backgroundColor:'white',color:'#163e41',paddingHorizontal:14,minHeight:44,borderRadius:14,borderWidth:1,borderColor:'#c7e2de'}}/>
    {!!error && <Text accessibilityLiveRegion="polite">{error}</Text>}
    <SectionList sections={sections} keyExtractor={r => r.code} stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom:inset.bottom+20}}
      renderSectionHeader={({section}) => <Text accessibilityRole="header" style={{color:'#3d6465',fontSize:13,fontWeight:'700',marginTop:12,marginBottom:7}}>{section.title} · {section.data.length}</Text>}
      ListEmptyComponent={<Text style={{padding:12,color:'#446760'}}>{rows ? 'No matching languages.' : error ? '' : 'Loading languages…'}</Text>}
      renderItem={({item}) => {
        const textReady = item.state !== 'available';
        const needsMic = item.speech === 'downloadable';
        const canDownload = !textReady || needsMic;
        const canRemove = item.state === 'installed' || item.speech === 'ready';
        const label = busy === item.code
          ? progress?.code === item.code ? progress.stage + (progress.percent >= 0 ? ' ' + progress.percent + '%' : ' downloading…') : 'Preparing…'
          : canDownload ? (textReady ? 'Download mic' : 'Download') : 'Remove';
        const remove = () => Alert.alert('Remove '+item.name+'?', 'Remove downloaded text and microphone files for this language?',[
          {text:'Cancel'},{text:'Remove',onPress:() => change(item,true)}]);
        return <View style={{flexDirection:'row',alignItems:'center',padding:12,gap:8,marginBottom:6,backgroundColor:'white',borderWidth:1,borderColor:'#d5e9e5',borderRadius:16}}>
          <View style={{flex:1}}>
            <Text style={{fontSize:17,fontWeight:'700',color:'#164742'}}>{item.name}</Text>
            <Text style={{color:'#446760'}}>Text · {item.state === 'included' ? 'Included' : textReady ? 'Ready' : 'Download needed'}</Text>
            <Text style={{color:'#446760'}}>Mic · {needsMic ? 'Download needed' : item.speech === 'ready' ? 'Ready' : 'Depends on Android speech support'}</Text>
          </View>
          <View style={{alignItems:'center'}}>
          {(canDownload || canRemove) && <Pressable accessibilityRole="button" disabled={!!busy}
            onPress={() => canDownload ? change(item,false) : remove()}
            style={{padding:12,backgroundColor:'#dcf3ee',borderRadius:12}}>
            <Text style={{color:'#075d54'}}>{label}</Text>
          </Pressable>}
          {canDownload && canRemove && <Pressable disabled={!!busy} onPress={remove} accessibilityRole="button" style={{padding:8}}><Text>Remove</Text></Pressable>}
          </View>
        </View>;
      }}/>
  </View>;
}
