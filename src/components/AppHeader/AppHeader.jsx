import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Moon, Sun } from 'lucide-react-native';
import { createStyles } from './AppHeader.styles';

export default function AppHeader({
  theme,
  activeProfileName,
  onToggleTheme,
}) {
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>MD</Text>
        </View>
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {activeProfileName || 'MD CV Studio'}
          </Text>
          <View style={styles.subRow}>
            <View style={styles.dot} />
            <Text style={styles.subText} numberOfLines={1}>
              Saved offline on device
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.right}>
        <Pressable
          style={styles.iconBtn}
          onPress={onToggleTheme}
          accessibilityLabel="Toggle Light or Dark mode"
        >
          {theme.mode === 'dark' ? (
            <Sun size={18} color={theme.ink} />
          ) : (
            <Moon size={18} color={theme.ink} />
          )}
        </Pressable>
      </View>
    </View>
  );
}
