import {useEffect,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function useOfflinePreference() {
  const [offline,setOffline] = useState(null);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem('@bubble_ai_mode').then(mode => {
      if (active) setOffline(mode === 'offline');
    }).catch(() => { if (active) setOffline(true); });
    return () => { active = false; };
  },[]);
  return offline;
}
