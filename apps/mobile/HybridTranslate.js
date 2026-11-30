import useOfflinePreference from './useOfflinePreference';
import React, {useEffect, useRef, useState} from 'react';
import {AppState, Keyboard, PermissionsAndroid, Pressable, StyleSheet, Switch, Text, TextInput, View} from 'react-native';
import {requireOptionalNativeModule} from 'expo';

const bridge = requireOptionalNativeModule('BubbleLive');
let sequence = 0;

function Action({children, onPress, disabled, primary}) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({pressed}) => [s.action, primary && s.primary, (disabled || pressed) && s.dim]}>
    <Text style={[s.actionText, primary && s.light]}>{children}</Text>
  </Pressable>;
}

export default function HybridTranslate({source, target, onPhrases}) {
  const [reverse, setReverse] = useState(false);
  const [from, to] = reverse ? [target, source] : [source, target];
  const [input, setInput] = useState('');
  const preferOffline = useOfflinePreference();
  const [override, setLocal] = useState(false);
  const local = preferOffline || override;
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState('');
  const alive = useRef(false);
  const lock = useRef('');
  const mic = useRef(null);
  const timer = useRef();
  const supported = !!bridge?.hybridTranslate;

  function finishCapture() {
    clearTimeout(timer.current);
    if (mic.current) bridge.endCapture(mic.current);
    mic.current = null;
    lock.current = '';
    setBusy('');
  }

  useEffect(() => {
    alive.current = true;
    const sub = bridge?.addListener('live', ({id, kind, text, suffix}) => {
      if (id !== mic.current) return;
      if (kind === 'partial') setInput([text, suffix].filter(Boolean).join(' ').slice(0,1000));
      if (kind === 'final') { setInput(text.slice(0,1000)); finishCapture(); }
      if (kind === 'error') { setNotice(text); finishCapture(); }
    });
    const app = AppState.addEventListener('change', state => {
      if (state === 'background' && mic.current) finishCapture();
    });
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
      if (mic.current) bridge.endCapture(mic.current);
      sub?.remove(); app.remove();
    };
  }, []);

  useEffect(() => {
    if (!supported) return;
    let active = true;
    async function refresh() {
      try {
        const info = await bridge.hybridStatus(from.code, to.code);
        if (active) setStatus(info);
      } catch { if (active) setNotice('Could not check installed models. You can still try translating.'); }
    }
    refresh();
    const sub = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
    return () => { active = false; sub.remove(); };
  }, [from.code, to.code, supported]);

  async function run(label, work) {
    if (lock.current) return;
    lock.current = label;
    Keyboard.dismiss(); setBusy(label); setNotice('');
    try { await work(); }
    catch (err) { if (alive.current) setNotice(err?.message || 'Try again when the model is ready.'); }
    finally { if (alive.current) { lock.current = ''; setBusy(''); } }
  }
  function prepare(nano) {
    run('Downloading…', async () => {
      await bridge.prepareOffline(from.code, to.code, nano);
      const info = await bridge.hybridStatus(from.code, to.code);
      if (alive.current) setStatus(info);
    });
  }
  async function dictate() {
    if (mic.current) { bridge.release(mic.current); return; }
    if (lock.current) return;
    lock.current = 'dictation';
    setBusy('Opening microphone…'); setNotice(''); setResult(null);
    try {
      const permission = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
      if (!alive.current) return;
      if (permission !== PermissionsAndroid.RESULTS.GRANTED) throw new Error('Allow microphone access or type your message.');
      mic.current = 'offline-' + ++sequence;
      bridge.listenOffline(mic.current, from.code);
      setBusy('Listening…');
      timer.current = setTimeout(() => {
        finishCapture(); setNotice('Microphone closed. Review your text before translating.');
      }, 30000);
    } catch (err) { if (alive.current) { finishCapture(); setNotice(err.message); } }
  }
  return <View style={s.body}>
    <View style={s.row}>
      <Text style={s.pair}>{from.name} → {to.name}</Text>
      <Action disabled={!!busy} onPress={() => { setReverse(!reverse); setInput(result?.text || ''); setResult(null); setNotice(''); }}>Swap</Action>
    </View>
    <TextInput multiline maxLength={1000} editable={!busy} value={input} placeholder="What would you like to say?"
      accessibilityLabel={'Message in ' + from.name} onChangeText={value => {setInput(value); setResult(null);}}
      style={s.input}/>
    <View style={s.row}><Text style={s.pair}>Offline only</Text>
      <Switch accessibilityLabel="Offline only" value={!!local} disabled={!!busy || preferOffline !== false} onValueChange={v => {setLocal(v); setResult(null);}}/>
    </View>
    <Text style={s.caption}>{local ? 'Use a model stored on this phone.' : 'Try Gemini Nano first. Firebase can use the cloud when Nano is unavailable.'}</Text>
    <View style={s.actions}>
      <Action primary disabled={!supported || preferOffline === null || !!busy || !input.trim()} onPress={() => run('Translating…', async () => {
        setResult(null);
        const answer = await bridge.hybridTranslate(from.code, to.code, input.trim(), local);
        if (alive.current) setResult(answer);
      })}>Translate</Action>
      <Action disabled={!supported || (!!busy && !mic.current)} onPress={dictate}>{mic.current ? 'Finish speaking' : 'Dictate offline'}</Action>
    </View>
    {!!busy && <Text accessibilityLiveRegion="polite" style={s.caption}>{busy}</Text>}
    {result && <View style={s.result}><Text style={s.caption}>{result.engine}</Text><Text selectable style={s.output}>{result.text}</Text></View>}
    {!!notice && <Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
    {supported && status && <>
      <Text style={s.caption}>Gemini Nano · {status.nano}   |   Language pack · {status.pack}</Text>
      <View style={s.actions}>
        {['downloadable','downloading'].includes(status.nano) && <Action disabled={!!busy} onPress={() => prepare(true)}>Prepare Gemini Nano</Action>}
        {[from, to].filter((lang,i) => (i === 0 ? status.speech : status.replySpeech) === 'downloadable').map(lang =>
          <Action key={lang.code} disabled={!!busy} onPress={() => run('Downloading speech…', async () => {
            await bridge.prepareSpeech(lang.code);
            const info = await bridge.hybridStatus(from.code, to.code);
            if (alive.current) setStatus(info);
          })}>Download {lang.name} speech</Action>)}
        {status.pack === 'downloadable' && <Action disabled={!!busy} onPress={() => prepare(false)}>Download offline pair</Action>}
      </View>
    </>}
    {!supported && <Text style={s.notice}>Install the updated Bubble Android build to use hybrid translation.</Text>}
    <Action onPress={onPhrases}>Open travel phrasebook</Action>
  </View>;
}

const s = StyleSheet.create({
  body:{gap:12,paddingVertical:10}, row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},
  actions:{flexDirection:'row',gap:8,flexWrap:'wrap'}, pair:{color:'#163d41',fontWeight:'700',fontSize:16,flexShrink:1},
  input:{backgroundColor:'white',borderRadius:16,borderWidth:1,borderColor:'#afd9d3',padding:14,minHeight:80,color:'#173a3f',textAlignVertical:'top'},
  action:{backgroundColor:'#def3ef',paddingHorizontal:14,paddingVertical:11,borderRadius:14,alignItems:'center'},primary:{backgroundColor:'#007c74'},
  dim:{opacity:0.55},actionText:{color:'#145c56',fontWeight:'700'},light:{color:'white'},caption:{color:'#46676a',lineHeight:19},
  result:{borderRadius:16,backgroundColor:'white',padding:15,gap:8},output:{color:'#085b55',fontSize:19},notice:{color:'#85401d'}
});
