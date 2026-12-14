import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { TRACK_LIST } from '../../data/careerTracks';
import { createStyles } from './TrackPickerModal.styles';

export default function TrackPickerModal({
  visible,
  mode = 'new',
  theme,
  onSelectTrack,
  onClose,
}) {
  const [useSample, setUseSample] = useState(true);
  const styles = createStyles(theme);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <Text style={styles.heading}>
              {mode === 'switch' ? 'Switch Career Track' : 'New Offline CV Draft'}
            </Text>
            <Pressable style={styles.closeBtn} onPress={onClose}>
              <X size={18} color={theme.ink} />
            </Pressable>
          </View>

          <Text style={styles.sub}>
            Pick the job track you are applying for — sections and layout adapt automatically.
          </Text>

          {mode === 'new' && (
            <View style={styles.toggleRow}>
              <Pressable
                style={[styles.toggleBtn, useSample && styles.toggleBtnActive]}
                onPress={() => setUseSample(true)}
              >
                <Text style={[styles.toggleText, useSample && styles.toggleTextActive]}>
                  With Sample Content
                </Text>
              </Pressable>
              <Pressable
                style={[styles.toggleBtn, !useSample && styles.toggleBtnActive]}
                onPress={() => setUseSample(false)}
              >
                <Text style={[styles.toggleText, !useSample && styles.toggleTextActive]}>
                  Start Blank
                </Text>
              </Pressable>
            </View>
          )}

          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {TRACK_LIST.map((track) => (
              <Pressable
                key={track.id}
                style={styles.card}
                onPress={() => onSelectTrack(track.id, useSample)}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>{track.name}</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{track.badge}</Text>
                  </View>
                </View>
                <Text style={styles.cardDesc}>{track.description}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
