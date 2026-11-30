import React, {useEffect,useState} from 'react';
import {AppState,Platform,StyleSheet,Text,View} from 'react-native';
import {requireOptionalNativeModule} from 'expo';
import useOfflinePreference from './useOfflinePreference';

const bridge = requireOptionalNativeModule('BubbleLive');

function connectionOffline() {
  if (bridge?.isOffline) return bridge.isOffline();
  if (Platform.OS === 'web' && typeof navigator.onLine === 'boolean') return !navigator.onLine;
  return null;
}

export default function ModeBadge() {
  const forced = useOfflinePreference();
  const [disconnected,setDisconnected] = useState(connectionOffline);
  useEffect(() => {
    if (forced) return;
    let timer;
    function resume(state) {
      clearInterval(timer);
      if (state === 'active') {
        const refresh = () => setDisconnected(connectionOffline());
        refresh();
        timer = setInterval(refresh,2000);
      }
    }
    resume(AppState.currentState ?? 'active');
    const sub = AppState.addEventListener('change',resume);
    return () => { clearInterval(timer); sub.remove(); };
  },[forced]);
  const offline = forced || disconnected;
  const label = offline ? 'Offline' : forced === null || disconnected === null ? 'Checking' : 'Online';
  const color = offline ? '#285779' : '#17644e';
  return <View accessible accessibilityLabel={label + ' mode'} style={[s.badge,{backgroundColor:offline ? '#e1eef7' : '#e0f5ec'}]}>
    <View style={[s.dot,{backgroundColor:color}]}/><Text style={[s.label,{color}]}>{label}</Text>
  </View>;
}

const s = StyleSheet.create({
  badge:{alignSelf:'center',flexDirection:'row',alignItems:'center',gap:4,borderRadius:12,paddingVertical:2,paddingHorizontal:8},
  dot:{width:6,height:6,borderRadius:3},label:{fontWeight:'700',fontSize:11}
});
