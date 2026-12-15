import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import {
  ArrowRight,
  Download,
  FileDown,
  FileText,
  X,
} from 'lucide-react-native';
import { createStyles } from './ExportModal.styles';

export default function ExportModal({
  visible,
  theme,
  profile,
  onDownloadPdf,
  onDownloadDocx,
  onExportJson,
  onClose,
}) {
  const styles = createStyles(theme);
  const [busy, setBusy] = useState('');

  const runAction = async (key, fn) => {
    if (busy) return;
    setBusy(key);
    try {
      await fn();
      onClose?.();
    } finally {
      setBusy('');
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={() => !busy && onClose?.()}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => !busy && onClose?.()}
      >
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>EXPORT CV</Text>
              <Text style={styles.heading} numberOfLines={1}>
                {profile?.name || 'Current Draft'}
              </Text>
            </View>
            <Pressable
              style={styles.closeBtn}
              onPress={() => !busy && onClose?.()}
            >
              <X size={18} color={theme.ink} />
            </Pressable>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.primaryAction}
              onPress={() => runAction('pdf', onDownloadPdf)}
            >
              <View style={styles.actionLeft}>
                {busy === 'pdf' ? (
                  <ActivityIndicator color={theme.primaryText} size="small" />
                ) : (
                  <Download size={19} color={theme.primaryText} />
                )}
                <Text style={styles.primaryTitle}>Download PDF</Text>
              </View>
              <ArrowRight size={17} color={theme.primaryText} />
            </Pressable>

            <Pressable
              style={styles.rowAction}
              onPress={() => runAction('docx', onDownloadDocx)}
            >
              <View style={styles.actionLeft}>
                {busy === 'docx' ? (
                  <ActivityIndicator color={theme.ink} size="small" />
                ) : (
                  <FileText size={18} color={theme.ink} />
                )}
                <Text style={styles.rowTitle}>Download Word (.docx)</Text>
              </View>
              <ArrowRight size={16} color={theme.inkMuted} />
            </Pressable>

            <Pressable
              style={styles.rowAction}
              onPress={() => runAction('json', onExportJson)}
            >
              <View style={styles.actionLeft}>
                {busy === 'json' ? (
                  <ActivityIndicator color={theme.ink} size="small" />
                ) : (
                  <FileDown size={18} color={theme.ink} />
                )}
                <Text style={styles.rowTitle}>Save Backup (.json)</Text>
              </View>
              <ArrowRight size={16} color={theme.inkMuted} />
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
