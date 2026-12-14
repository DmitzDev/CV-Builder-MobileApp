import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import {
  ArrowRight,
  Compass,
  Download,
  FileDown,
  FileText,
  FileUp,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { createStyles } from './ExportScreen.styles';

export default function ExportScreen({
  theme,
  profile,
  onDownloadPdf,
  onDownloadDocx,
  onExportJson,
  onImportJson,
  onSwitchTrack,
  onLoadSample,
  onClearDraft,
}) {
  const styles = createStyles(theme);
  const [busy, setBusy] = useState('');

  const runAction = async (key, fn) => {
    if (busy) return;
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy('');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Offline Document Export</Text>

        <Pressable
          style={styles.primaryAction}
          onPress={() => runAction('pdf', onDownloadPdf)}
        >
          <View style={styles.primaryLeft}>
            {busy === 'pdf' ? (
              <ActivityIndicator color={theme.primaryText} size="small" />
            ) : (
              <Download size={20} color={theme.primaryText} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.primaryTitle}>Download Exact A4 PDF</Text>
              <Text style={styles.primarySub}>
                Selectable vector text • 1:1 with Live Preview
              </Text>
            </View>
          </View>
          <ArrowRight size={18} color={theme.primaryText} />
        </Pressable>

        <Pressable
          style={styles.rowAction}
          onPress={() => runAction('docx', onDownloadDocx)}
        >
          <View style={styles.rowLeft}>
            {busy === 'docx' ? (
              <ActivityIndicator color={theme.ink} size="small" />
            ) : (
              <FileText size={19} color={theme.ink} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Download Word (.docx)</Text>
              <Text style={styles.rowSub}>Editable Microsoft Word A4 format</Text>
            </View>
          </View>
          <ArrowRight size={16} color={theme.inkMuted} />
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Local Backup & Draft Tools</Text>

        <Pressable
          style={styles.rowAction}
          onPress={() => runAction('json', onExportJson)}
        >
          <View style={styles.rowLeft}>
            <FileDown size={18} color={theme.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Export Local JSON Backup</Text>
              <Text style={styles.rowSub}>Compatible with MD CV Studio Web</Text>
            </View>
          </View>
          <ArrowRight size={16} color={theme.inkMuted} />
        </Pressable>

        <Pressable style={styles.rowAction} onPress={onImportJson}>
          <View style={styles.rowLeft}>
            <FileUp size={18} color={theme.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Import JSON Backup</Text>
              <Text style={styles.rowSub}>Load a saved draft from phone storage</Text>
            </View>
          </View>
          <ArrowRight size={16} color={theme.inkMuted} />
        </Pressable>

        <Pressable style={styles.rowAction} onPress={onSwitchTrack}>
          <View style={styles.rowLeft}>
            <Compass size={18} color={theme.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Switch Career Track</Text>
              <Text style={styles.rowSub}>Adapt section order for another role</Text>
            </View>
          </View>
          <ArrowRight size={16} color={theme.inkMuted} />
        </Pressable>

        <Pressable style={styles.rowAction} onPress={onLoadSample}>
          <View style={styles.rowLeft}>
            <Sparkles size={18} color={theme.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Load Track Sample Data</Text>
              <Text style={styles.rowSub}>Fill current draft with realistic example</Text>
            </View>
          </View>
          <RotateCcw size={15} color={theme.inkMuted} />
        </Pressable>

        <Pressable style={[styles.rowAction, styles.dangerRow]} onPress={onClearDraft}>
          <View style={styles.rowLeft}>
            <Trash2 size={18} color={theme.danger} />
            <View style={{ flex: 1 }}>
              <Text style={styles.dangerTitle}>Clear Current Draft</Text>
              <Text style={styles.rowSub}>Erase all fields in "{profile.name}"</Text>
            </View>
          </View>
        </Pressable>
      </View>

      <View style={styles.offlineBox}>
        <Text style={styles.offlineTitle}>Strict On-Device Offline Privacy</Text>
        <Text style={styles.offlineDesc}>
          All your CVs, 1×1 ID photos, and exports are generated and stored exclusively on your
          device. Nothing is uploaded to any server.
        </Text>
      </View>

      <Text style={styles.footer}>MD CV STUDIO ANDROID • CRAFTED BY MITCHDEV</Text>
    </ScrollView>
  );
}
