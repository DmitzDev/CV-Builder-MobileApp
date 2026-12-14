import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { generateCVHtml } from '../../utils/cvHtmlGenerator';
import { createStyles } from './PreviewScreen.styles';

const TEMPLATES = [
  { id: 'single', label: 'Classic' },
  { id: 'two-column', label: '2-Col' },
  { id: 'executive', label: 'Exec' },
  { id: 'minimal', label: 'Minimal' },
];

const FONTS = [
  { id: 'sans', label: 'Sans' },
  { id: 'jakarta', label: 'Clean' },
  { id: 'serif', label: 'Serif' },
];

const DENSITIES = [
  { id: 'compact', label: 'Compact' },
  { id: 'normal', label: 'Normal' },
  { id: 'relaxed', label: 'Relaxed' },
];

export default function PreviewScreen({
  theme,
  profile,
  onUpdateProfile,
}) {
  const styles = createStyles(theme);
  const [showMoreStyles, setShowMoreStyles] = useState(false);
  const [pageCount, setPageCount] = useState(1);

  const html = useMemo(
    () => generateCVHtml(profile, { previewMode: true }),
    [profile]
  );

  const handleMessage = (event) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg?.type === 'metrics' && typeof msg.pages === 'number') {
        setPageCount(msg.pages);
      }
    } catch {
      // Ignore non-JSON messages
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.controlsBar}>
        <View style={styles.topMetaRow}>
          <View style={styles.pageBadge}>
            <Text style={styles.pageBadgeText}>
              A4 • {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
            </Text>
          </View>
          <Pressable onPress={() => setShowMoreStyles((v) => !v)}>
            <Text style={styles.toggleStyleBtn}>
              {showMoreStyles ? 'Hide Font & Spacing ▲' : 'Font & Spacing ▾'}
            </Text>
          </Pressable>
        </View>

        {/* 4 HR-Friendly Templates */}
        <View style={styles.chipRow}>
          {TEMPLATES.map((t) => {
            const active = profile.template === t.id;
            return (
              <Pressable
                key={t.id}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => onUpdateProfile({ template: t.id })}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {showMoreStyles && (
          <>
            <Text style={styles.subRowLabel}>Typography</Text>
            <View style={styles.chipRow}>
              {FONTS.map((f) => {
                const active = profile.font === f.id;
                return (
                  <Pressable
                    key={f.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => onUpdateProfile({ font: f.id })}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.subRowLabel}>Spacing</Text>
            <View style={styles.chipRow}>
              {DENSITIES.map((d) => {
                const active = (profile.density || 'normal') === d.id;
                return (
                  <Pressable
                    key={d.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => onUpdateProfile({ density: d.id })}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {d.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </View>

      <View style={styles.webWrap}>
        <WebView
          originWhitelist={['*']}
          source={{ html }}
          style={styles.webview}
          scalesPageToFit={false}
          onMessage={handleMessage}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}
