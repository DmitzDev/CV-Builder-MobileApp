import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { createStyles } from './IntroSplash.styles';

export default function IntroSplash({ onFinish }) {
  const styles = createStyles();
  const fade = useRef(new Animated.Value(1)).current;
  const bar = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        tension: 70,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(bar, {
        toValue: 1,
        duration: 1150,
        useNativeDriver: false,
      }),
    ]).start(() => {
      Animated.timing(fade, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }).start(() => onFinish?.());
    });
  }, [bar, fade, onFinish, scale]);

  const widthInterpolate = bar.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: fade }]}>
      <View style={styles.cropTL} />
      <View style={styles.cropTR} />
      <View style={styles.cropBL} />
      <View style={styles.cropBR} />

      <Animated.View style={{ alignItems: 'center', transform: [{ scale }] }}>
        <View style={styles.monogramBox}>
          <Text style={styles.monogramText}>MD</Text>
        </View>
        <Text style={styles.title}>CV Studio</Text>
        <Text style={styles.subtitle}>100% Offline • Exact A4 Resume Builder</Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: widthInterpolate }]} />
        </View>
      </Animated.View>

      <Text style={styles.footer}>CRAFTED BY MITCHDEV</Text>
    </Animated.View>
  );
}
