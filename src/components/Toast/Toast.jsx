import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from './Toast.styles';

export default function Toast({ theme, toast }) {
  if (!toast || !toast.message) return null;
  const styles = createStyles(theme);
  const isErr = toast.type === 'error';

  return (
    <View style={styles.wrap} pointerEvents="none">
      <View style={[styles.pill, isErr && styles.pillError]}>
        <Text style={[styles.text, isErr && styles.textError]}>
          {toast.message}
        </Text>
      </View>
    </View>
  );
}
