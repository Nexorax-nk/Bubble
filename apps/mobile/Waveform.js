import React, { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, Platform, View } from 'react-native';

// Outer tips taper to dots; the two inner crests echo the curved rim.
const bars = [4, 8, 16, 30, 45, 34, 18, 26, 11];
const colors = ['#a5e3dd','#81d8cf','#59cfc2','#31c2b1','#11ad9f','#099f92','#11ae9f','#30beae','#65d3c5'];
const phases = Array.from({ length: 25 }, (_, i) => i / 24);
const waves = bars.map((_, i) => phases.map(t =>
  0.77 + 0.18 * Math.cos(2 * Math.PI * (t + i / 9))
       + 0.05 * Math.cos(4 * Math.PI * (t + i / 12))
));

export function useWavePhase(listening, visible) {
  const [phase] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; sub.remove(); };
  }, []);
  useEffect(() => {
    if (!visible || reduceMotion) { phase.setValue(0); return; }
    const loop = Animated.loop(Animated.timing(phase, {
      toValue: 1, duration: listening ? 850 : 1900, easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web', isInteraction: false,
    }));
    function update(state) {
      loop.stop();
      if (state === 'active') {
        loop.reset();
        loop.start();
      }
    }
    update(AppState.currentState || 'active');
    const subscription = AppState.addEventListener('change', update);
    return () => { subscription.remove(); loop.stop(); };
  }, [phase, listening, visible, reduceMotion]);
  return phase;
}

export const Waveform = React.memo(function Waveform({ phase, reverse, scale, isListening }) {
  const heights = useMemo(() => waves.map(outputRange =>
    phase.interpolate({ inputRange: phases, outputRange })
  ), [phase]);
  return <View style={{ flexDirection: reverse ? 'row-reverse' : 'row', alignItems: 'center', gap: 3.7 * scale, height: 58 * scale }}>
    {bars.map((height,i) => <Animated.View key={i} style={{
      width: 3.5 * scale, height: height * scale * (isListening ? 1.2 : 1),
      borderRadius: 3, backgroundColor: colors[i],
      transform: [{ scaleY: heights[i] }],
    }}/>)}
  </View>;
});
