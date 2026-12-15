import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, Compass, Download, Moon, Sun } from 'lucide-react-native';
import { createStyles } from './AppHeader.styles';

export default function AppHeader({
  theme,
  activeProfileName,
  activeTrackLabel,
  onSwitchTrack,
  onOpenExport,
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
              Saved offline
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.right}>
        {Boolean(activeTrackLabel && onSwitchTrack) && (
          <Pressable
            style={styles.trackPill}
            onPress={onSwitchTrack}
            accessibilityLabel="Switch Career Track"
          >
            <Compass size={13} color={theme.ink} />
            <Text style={styles.trackPillText} numberOfLines={1}>
              {activeTrackLabel}
            </Text>
            <ChevronDown size={13} color={theme.inkMuted} />
          </Pressable>
        )}

        {Boolean(onOpenExport) && (
          <Pressable
            style={styles.exportBtn}
            onPress={onOpenExport}
            accessibilityLabel="Export CV"
          >
            <Download size={16} color={theme.primaryText} />
          </Pressable>
        )}

        <Pressable
          style={styles.iconBtn}
          onPress={onToggleTheme}
          accessibilityLabel="Toggle Light or Dark mode"
        >
          {theme.mode === 'dark' ? (
            <Sun size={17} color={theme.ink} />
          ) : (
            <Moon size={17} color={theme.ink} />
          )}
        </Pressable>
      </View>
    </View>
  );
}
