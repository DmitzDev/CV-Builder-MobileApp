import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Copy, Edit3, FileUp, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { getTrackConfig } from '../../data/careerTracks';
import { createStyles } from './HomeScreen.styles';

const TEMPLATE_LABELS = {
  single: 'Classic',
  'two-column': '2-Col',
  executive: 'Exec',
  minimal: 'Minimal',
};

function formatUpdated(ts) {
  try {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return 'Local';
  }
}

export default function HomeScreen({
  theme,
  profiles,
  activeId,
  onSelectProfile,
  onCreateNew,
  onDuplicateProfile,
  onRenameProfile,
  onDeleteProfile,
  onImportJson,
}) {
  const styles = createStyles(theme);
  const [renamingId, setRenamingId] = useState(null);
  const [renameText, setRenameText] = useState('');

  const commitRename = (id) => {
    const trimmed = renameText.trim();
    if (trimmed) onRenameProfile(id, trimmed);
    setRenamingId(null);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>100% OFFLINE LOCAL VAULT</Text>
        <Text style={styles.heroTitle}>Your CV Drafts</Text>
        <Text style={styles.heroSub}>
          Every draft and 1×1 photo stays strictly on this phone — no account, no cloud, works
          even on Airplane Mode.
        </Text>

        <View style={styles.actionRow}>
          <Pressable style={styles.primaryBtn} onPress={onCreateNew}>
            <Plus size={16} color={theme.primaryText} />
            <Text style={styles.primaryBtnText}>New CV Draft</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={onImportJson}>
            <FileUp size={15} color={theme.ink} />
            <Text style={styles.secondaryBtnText}>Import JSON</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.sectionLabel}>
        Saved on Device ({profiles.length})
      </Text>

      {profiles.map((profile) => {
        const isActive = profile.id === activeId;
        const track = getTrackConfig(profile.trackId);
        const tplName = TEMPLATE_LABELS[profile.template] || 'Classic';
        const isRenaming = renamingId === profile.id;

        return (
          <View key={profile.id} style={[styles.card, isActive && styles.cardActive]}>
            {isRenaming ? (
              <View style={styles.renameRow}>
                <TextInput
                  style={styles.renameInput}
                  value={renameText}
                  onChangeText={setRenameText}
                  placeholder="Draft name"
                  placeholderTextColor={theme.inkPlaceholder}
                  autoFocus
                  onSubmitEditing={() => commitRename(profile.id)}
                />
                <Pressable style={styles.saveRenameBtn} onPress={() => commitRename(profile.id)}>
                  <Text style={styles.saveRenameText}>Save</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {profile.name}
                  </Text>
                  <Text style={styles.cardMeta} numberOfLines={1}>
                    {track.shortName} • {tplName} • Updated {formatUpdated(profile.updatedAt)}
                  </Text>
                </View>
                {isActive && (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>ACTIVE</Text>
                  </View>
                )}
              </View>
            )}

            <View style={styles.cardActions}>
              <Pressable
                style={styles.openBtn}
                onPress={() => onSelectProfile(profile.id, true)}
              >
                <Edit3 size={14} color={theme.ink} />
                <Text style={styles.openBtnText}>Open Editor</Text>
              </Pressable>

              <View style={styles.smallActions}>
                <Pressable
                  style={styles.iconBtn}
                  onPress={() => {
                    setRenamingId(profile.id);
                    setRenameText(profile.name);
                  }}
                >
                  <Pencil size={15} color={theme.inkBody} />
                </Pressable>
                <Pressable
                  style={styles.iconBtn}
                  onPress={() => onDuplicateProfile(profile.id)}
                >
                  <Copy size={15} color={theme.inkBody} />
                </Pressable>
                {profiles.length > 1 && (
                  <Pressable
                    style={styles.iconBtn}
                    onPress={() => onDeleteProfile(profile.id)}
                  >
                    <Trash2 size={15} color={theme.danger} />
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}
