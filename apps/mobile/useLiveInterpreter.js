import useOfflinePreference from './useOfflinePreference';
import {useCallback, useEffect, useRef, useState} from 'react';
import {Animated, AppState, PermissionsAndroid, Platform} from 'react-native';
import {requireOptionalNativeModule} from 'expo';
import * as Speech from 'expo-speech';

const bridge = requireOptionalNativeModule('BubbleLive');
const empty = {input:'',suffix:''};
let sequence = 0;

let warmupRequested = false;

function prepareInterpreter() {
  if (!bridge || warmupRequested) return;
  warmupRequested = true;
  bridge.prepare?.();
  Speech.isSpeakingAsync().catch(() => {});
}

// Let React commit the splash first. No microphone permission or audio capture here.
export function useInterpreterStartup() {
  useEffect(() => {
    if (!bridge) return;
    let frame = null;
    const schedule = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(prepareInterpreter);
    };
    if (AppState.currentState !== 'background') schedule();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') schedule();
      else if (state === 'background') {
        if (frame !== null) cancelAnimationFrame(frame);
        warmupRequested = false;
      }
    });
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      sub.remove();
      warmupRequested = false;
    };
  }, []);
}

function createCaptionStore() {
  let value = empty;
  const listeners = new Set();
  return {
    read: () => value,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    write(next) { value = next; listeners.forEach(fn => fn()); },
  };
}

function fallbackTranscript(turn) {
  if (!turn.offline) return turn.partial || '';
  const parts = [turn.partial, turn.suffix].map(value => value?.trim()).filter(Boolean);
  return parts.join(/^(ja|zh|cmn)(-|$)/i.test(turn.source.code) ? '' : ' ');
}

function speakProgress(turn,text,done) {
  const remaining = text.trimStart().slice(turn.spoken || 0);
  const phrase = done ? remaining : remaining.match(/^.*(?:[!?。！？]|\.(?=\s))/su)?.[0];
  if (!phrase?.trim()) return;
  turn.spoken = (turn.spoken || 0) + phrase.length;
  Speech.speak(phrase.trim(), {language:turn.target.code,rate:1});
}

export function useLiveInterpreter(first,second) {
  const preferOffline = useOfflinePreference();
  const [captions] = useState(createCaptionStore);
  const [status,setStatus] = useState('idle');
  const [messages,setMessages] = useState([]);
  const [error,setError] = useState('');
  const [canRecord,setCanRecord] = useState(false);
  const [muted,setMuted] = useState(false);
  const level = useRef(new Animated.Value(0)).current;
  const active = useRef(null), latest = useRef(null), timer = useRef(null);
  const pending = useRef(new Map()), cache = useRef(new Map()), mute = useRef(false);
  const resetCapture = useCallback(() => {
    clearTimeout(timer.current);
    active.current = null;
    captions.write(empty);
    level.setValue(0);
    setStatus('idle');
  },[captions,level]);
  const stop = useCallback(() => {
    if (active.current) bridge?.endCapture?.(active.current.id);
    latest.current = null;
    Speech.stop().catch(() => {});
    resetCapture();
  },[resetCapture]);
  const stopAll = useCallback(() => {
    stop();
    for (const turn of pending.current.values()) clearTimeout(turn.watchdog);
    pending.current.clear();
    setMessages(items => items.map(i => i.pending ? {...i,pending:false,failed:true,translatedText:''} : i));
    warmupRequested = false;
    bridge?.stop();
  },[stop]);
  const submit = useCallback(turn => {
    if (!turn.released || !turn.original || active.current !== turn) return;
    resetCapture();
    turn.offline = turn.offline || !!bridge.isOffline?.();
    turn.key = JSON.stringify([turn.offline,turn.source.code,turn.target.code,turn.original]);
    const cached = cache.current.get(turn.key);
    const id = turn.editId || turn.id;
    const item = {id,fromFirst:turn.fromFirst,source:turn.source,target:turn.target,
      originalText:turn.original,engine:cached?.engine,translatedText:cached?.text || '',pending:!cached};
    setMessages(items => turn.editId ? items.map(i => i.id === id ? item : i) : [...items,item]);
    if (cached) {
      if (!mute.current) speakProgress(turn,cached.text,true);
      return;
    }
    pending.current.set(turn.id,turn);
    const translateLocally = (cloudError = '') => {
      if (turn.localStarted || !pending.current.has(turn.id)) return;
      turn.localStarted = true;
      clearTimeout(turn.watchdog);
      turn.watchdog = setTimeout(() => {
        if (pending.current.delete(turn.id)) setMessages(items => items.map(i => i.id === id
          ? {...i,pending:false,failed:true,translatedText:'',failureReason:'Translation timed out. Retry this message.'} : i));
      },75000);
      bridge.hybridTranslate(turn.source.code, turn.target.code, turn.original, true).then(answer => {
        if (!pending.current.delete(turn.id)) return;
        clearTimeout(turn.watchdog);
        if (cache.current.size >= 64) cache.current.delete(cache.current.keys().next().value);
        cache.current.set(turn.key, answer);
        if (!turn.spoken && !mute.current && latest.current === turn.id && !active.current) speakProgress(turn,answer.text,true);
        setMessages(items => items.map(i => i.id === id ? {...i,pending:false,translatedText:answer.text,engine:answer.engine} : i));
      }).catch(err => {
        if (!pending.current.delete(turn.id)) return;
        clearTimeout(turn.watchdog);
        const failureReason = [cloudError, err.message || 'Prepare the offline language pair in Settings.'].filter(Boolean).join(' ');
        setMessages(items => items.map(i => i.id === id ? {...i,pending:false,failed:true,translatedText:'',failureReason} : i));
        if (latest.current === turn.id) setError(failureReason);
      });
    };
    if (turn.offline) { translateLocally(); return; }
    turn.recover = translateLocally;
    turn.watchdog = setTimeout(() => translateLocally("Cloud translation timed out."),30000);
    bridge.translate(turn.id,turn.source.name,turn.target.name,turn.original);
  },[resetCapture]);
  useEffect(() => {
    let mounted = true;
    prepareInterpreter();
    if (bridge) PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO).then(result => {
      if (!mounted) return;
      const ok = result === PermissionsAndroid.RESULTS.GRANTED;
      setCanRecord(ok);
      if (!ok) setError('Enable microphone access in Android settings or type a message.');
    }).catch(() => { if (mounted) setError('Microphone permission unavailable. Type a message.'); });
    const sub = bridge?.addListener('live',({id,kind,text,suffix=''}) => {
      const request = pending.current.get(id);
      if (request) {
        if (!['progress','translated','error'].includes(kind)) return;
        if (request.localStarted) return;
        if (kind === 'error') { request.recover(text); return; }
        const done = kind !== 'progress';
        if (done) { clearTimeout(request.watchdog); pending.current.delete(id); }
        setMessages(items => items.map(i => i.id === (request.editId || id)
          ? {...i,pending:!done,failed:false,engine:'Cloud · Gemini',translatedText:text} : i));
        if (kind === 'translated') {
          if (cache.current.size >= 64) cache.current.delete(cache.current.keys().next().value);
          cache.current.set(request.key,{text,engine:'Cloud · Gemini'});
        }
        if (!mute.current && latest.current === id && !active.current) speakProgress(request,text,done);
        return;
      }
      const turn = active.current;
      if (turn?.id !== id) return;
      if (kind === 'ready' && !turn.released) {clearTimeout(timer.current);setStatus('listening');}
      if (kind === 'level') {
        const amplitude = Math.max(0,Math.min(1,Number(text)/10));
        if (Number.isFinite(amplitude)) Animated.timing(level,{
          toValue:amplitude,duration:110,useNativeDriver:Platform.OS !== 'web',isInteraction:false,
        }).start();
      }
      if (kind === 'partial' && (text !== turn.partial || suffix !== turn.suffix)) {
        turn.partial = text; turn.suffix = suffix;
        captions.write({input:text,suffix});
      }
      if (kind === 'final') {clearTimeout(timer.current); turn.original = text; captions.write({input:text,suffix:''}); submit(turn);}
      if (kind === 'error') {
        const captured = fallbackTranscript(turn);
        if (turn.released && captured) { turn.original = captured; submit(turn); }
        else {resetCapture();setError(text);}
      }
    });
    const app = AppState.addEventListener('change',s => {if (s === 'background') stopAll();});
    return () => { mounted = false; sub?.remove(); app.remove(); stopAll(); };
  },[captions,level,submit,resetCapture,stopAll]);
  function start(fromFirst,text='',edit=null) {
    if (active.current || preferOffline === null) return false;
    if (!bridge || (!text && !canRecord)) { setError('Voice input needs microphone access in the Android app.'); return false; }
    const turn = {id:String(++sequence),offline:preferOffline || !!bridge.isOffline?.(),original:text.trim(),released:Boolean(text),editId:edit?.id,
      fromFirst:edit?.fromFirst ?? fromFirst,source:edit?.source || (fromFirst ? first : second),target:edit?.target || (fromFirst ? second : first)};
    active.current = turn; latest.current = turn.id; setError('');
    if (text) submit(turn);
    else {
      setStatus('starting'); Speech.stop().catch(() => {}); if (turn.offline) bridge.listenOffline(turn.id,turn.source.code);
      else bridge.listen(turn.id,turn.source.code);
      timer.current = setTimeout(() => { if(active.current === turn){stop();setError('Microphone took too long to start. Hold to retry.');} },7000);
    }
    return true;
  }
  function finishTurn() {
    const turn = active.current;
    if (!turn || turn.released) return;
    turn.released = true;
    clearTimeout(timer.current);
    if (turn.original) {submit(turn);return;}
    setStatus('finishing');bridge.release(turn.id);
    timer.current = setTimeout(() => {
      if (active.current !== turn) return;
      bridge.endCapture?.(turn.id);
      const captured = fallbackTranscript(turn);
      if (captured) {turn.original = captured;submit(turn);}
      else {resetCapture();setError('No words heard. Hold to try again.');}
    },turn.offline ? 8000 : turn.partial ? 700 : 4500);
  }
  return {status,messages,captions,level,canRecord,error,muted,stop,start,finishTurn,
    toggleMute() {mute.current = !mute.current;setMuted(mute.current);if(mute.current) Speech.stop().catch(() => {});},
    clear() {stopAll();cache.current.clear();setMessages([]);setError('');}};
}
