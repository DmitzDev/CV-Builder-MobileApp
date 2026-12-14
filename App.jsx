import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Download, Edit3, Eye, FolderOpen } from 'lucide-react-native';

import { getTheme } from './src/theme/theme';
import { getTrackConfig } from './src/data/careerTracks';
import {
  createItemId,
  createProfileFromTrack,
  emptyCVData,
  normalizeCVData,
  normalizeSectionOrder,
} from './src/data/sampleData';
import {
  exportProfileJson,
  importProfileJson,
  loadThemeMode,
  loadVault,
  saveThemeMode,
  saveVault,
} from './src/storage/cvStorage';
import { exportProfileToPdf } from './src/utils/exportPdf';
import { exportProfileToDocx } from './src/utils/exportDocx';

import IntroSplash from './src/components/IntroSplash/IntroSplash';
import AppHeader from './src/components/AppHeader/AppHeader';
import TrackPickerModal from './src/components/TrackPickerModal/TrackPickerModal';
import ConfirmModal from './src/components/ConfirmModal/ConfirmModal';
import Toast from './src/components/Toast/Toast';

import HomeScreen from './src/screens/HomeScreen/HomeScreen';
import EditorScreen from './src/screens/EditorScreen/EditorScreen';
import PreviewScreen from './src/screens/PreviewScreen/PreviewScreen';
import ExportScreen from './src/screens/ExportScreen/ExportScreen';

const TABS = [
  { id: 'home', label: 'My CVs', Icon: FolderOpen },
  { id: 'editor', label: 'Editor', Icon: Edit3 },
  { id: 'preview', label: 'Preview', Icon: Eye },
  { id: 'export', label: 'Export', Icon: Download },
];

function MainApp() {
  const [showSplash, setShowSplash] = useState(true);
  const [ready, setReady] = useState(false);
  const [themeMode, setThemeMode] = useState('light');
  const [activeTab, setActiveTab] = useState('home');
  const [profiles, setProfiles] = useState([]);
  const [activeId, setActiveId] = useState('');
  const [trackModal, setTrackModal] = useState({ visible: false, mode: 'new' });
  const [confirmState, setConfirmState] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const theme = useMemo(() => getTheme(themeMode), [themeMode]);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Load 100% offline local vault on startup
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [vault, savedTheme] = await Promise.all([loadVault(), loadThemeMode()]);
      if (!mounted) return;
      setProfiles(vault.profiles);
      setActiveId(vault.activeId);
      setThemeMode(savedTheme);
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Auto-save drafts strictly on-device whenever profiles change
  useEffect(() => {
    if (!ready || profiles.length === 0) return;
    saveVault(profiles, activeId);
  }, [profiles, activeId, ready]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeId) || profiles[0] || null,
    [profiles, activeId]
  );

  const updateActiveProfile = useCallback(
    (updater) => {
      setProfiles((prev) =>
        prev.map((p) => {
          if (p.id !== activeId) return p;
          const patch = typeof updater === 'function' ? updater(p) : updater;
          return { ...p, ...patch, updatedAt: Date.now() };
        })
      );
    },
    [activeId]
  );

  const handleToggleTheme = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    saveThemeMode(next);
  };

  const handleSelectTrack = (trackId, useSample) => {
    if (trackModal.mode === 'switch' && activeProfile) {
      const track = getTrackConfig(trackId);
      updateActiveProfile({
        trackId: track.id,
        template: track.defaultTemplate,
        font: track.defaultFont,
        sectionOrder: normalizeSectionOrder(track.defaultSectionOrder),
        hiddenSections: [...track.defaultHiddenSections],
      });
      showToast(`Switched track to ${track.shortName}.`);
    } else {
      const created = createProfileFromTrack(trackId, { useSample });
      setProfiles((prev) => [created, ...prev]);
      setActiveId(created.id);
      setActiveTab('editor');
      showToast(`Created ${created.name} offline.`);
    }
    setTrackModal({ visible: false, mode: 'new' });
  };

  const handleDuplicateProfile = (id) => {
    const src = profiles.find((p) => p.id === id);
    if (!src) return;
    const copy = {
      ...JSON.parse(JSON.stringify(src)),
      id: createItemId('cv'),
      name: `${src.name} (Copy)`,
      updatedAt: Date.now(),
    };
    setProfiles((prev) => [copy, ...prev]);
    setActiveId(copy.id);
    showToast('Draft duplicated offline.');
  };

  const handleRenameProfile = (id, newName) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: newName, updatedAt: Date.now() } : p))
    );
    showToast('Draft renamed.');
  };

  const handleDeleteProfile = (id) => {
    const target = profiles.find((p) => p.id === id);
    if (!target || profiles.length <= 1) return;
    setConfirmState({
      title: 'Delete Offline Draft?',
      message: `This permanently deletes "${target.name}" from this phone.`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        const remaining = profiles.filter((p) => p.id !== id);
        setProfiles(remaining);
        if (activeId === id && remaining[0]) {
          setActiveId(remaining[0].id);
        }
        setConfirmState(null);
        showToast('Draft deleted.');
      },
    });
  };

  const handleImportJson = async () => {
    try {
      const imported = await importProfileJson();
      if (!imported) return;
      const { meta, data } = imported;
      const created = createProfileFromTrack(meta.trackId || 'tech', {
        useSample: false,
        customName: meta.name || data.personal.fullName || 'Imported CV',
      });
      created.template = meta.template || created.template;
      created.font = meta.font || created.font;
      created.density = meta.density || 'normal';
      if (Array.isArray(meta.sectionOrder)) {
        created.sectionOrder = normalizeSectionOrder(meta.sectionOrder);
      }
      if (Array.isArray(meta.hiddenSections)) {
        created.hiddenSections = meta.hiddenSections;
      }
      created.data = data;

      setProfiles((prev) => [created, ...prev]);
      setActiveId(created.id);
      setActiveTab('editor');
      showToast('JSON draft imported offline!');
    } catch (err) {
      showToast(err?.message || 'Could not import JSON file.', 'error');
    }
  };

  const handleDownloadPdf = async () => {
    if (!activeProfile) return;
    try {
      await exportProfileToPdf(activeProfile);
      showToast('Exact A4 PDF generated!');
    } catch (err) {
      showToast(err?.message || 'Could not generate PDF.', 'error');
    }
  };

  const handleDownloadDocx = async () => {
    if (!activeProfile) return;
    try {
      await exportProfileToDocx(activeProfile);
      showToast('Word (.docx) file generated!');
    } catch (err) {
      showToast(err?.message || 'Could not generate Word file.', 'error');
    }
  };

  const handleExportJson = async () => {
    if (!activeProfile) return;
    try {
      await exportProfileJson(activeProfile);
      showToast('JSON backup saved!');
    } catch (err) {
      showToast(err?.message || 'Could not export JSON.', 'error');
    }
  };

  const handleLoadSample = () => {
    if (!activeProfile) return;
    const track = getTrackConfig(activeProfile.trackId);
    updateActiveProfile({
      data: normalizeCVData(JSON.parse(JSON.stringify(track.sampleData))),
    });
    showToast(`Loaded ${track.shortName} sample data.`);
  };

  const handleClearDraft = () => {
    if (!activeProfile) return;
    setConfirmState({
      title: 'Clear Current Draft?',
      message: `All fields in "${activeProfile.name}" will be reset to blank.`,
      confirmLabel: 'Clear',
      onConfirm: () => {
        updateActiveProfile({ data: normalizeCVData(emptyCVData) });
        setConfirmState(null);
        showToast('Draft cleared.');
      },
    });
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          backgroundColor: theme.bgSurface,
        },
        body: {
          flex: 1,
          backgroundColor: theme.bgApp,
        },
        tabBar: {
          height: 62,
          backgroundColor: theme.bgSurface,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingBottom: 4,
        },
        tabBtn: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          paddingVertical: 6,
        },
        tabIndicator: {
          width: 20,
          height: 2.5,
          borderRadius: 99,
          marginBottom: 2,
          backgroundColor: 'transparent',
        },
        tabIndicatorActive: {
          backgroundColor: theme.ink,
        },
        tabLabel: {
          fontSize: 11,
          fontWeight: '600',
          color: theme.inkMuted,
        },
        tabLabelActive: {
          fontWeight: '800',
          color: theme.ink,
        },
      }),
    [theme]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />

      {showSplash && <IntroSplash onFinish={() => setShowSplash(false)} />}

      <AppHeader
        theme={theme}
        activeProfileName={activeProfile?.name}
        onToggleTheme={handleToggleTheme}
      />

      <View style={styles.body}>
        {ready && activeProfile && activeTab === 'home' && (
          <HomeScreen
            theme={theme}
            profiles={profiles}
            activeId={activeId}
            onSelectProfile={(id, openEditor) => {
              setActiveId(id);
              if (openEditor) setActiveTab('editor');
            }}
            onCreateNew={() => setTrackModal({ visible: true, mode: 'new' })}
            onDuplicateProfile={handleDuplicateProfile}
            onRenameProfile={handleRenameProfile}
            onDeleteProfile={handleDeleteProfile}
            onImportJson={handleImportJson}
          />
        )}

        {ready && activeProfile && activeTab === 'editor' && (
          <EditorScreen
            theme={theme}
            profile={activeProfile}
            onChangeData={(data) => updateActiveProfile({ data })}
            onChangeHiddenSections={(hiddenSections) =>
              updateActiveProfile({ hiddenSections })
            }
            onNotify={showToast}
          />
        )}

        {ready && activeProfile && activeTab === 'preview' && (
          <PreviewScreen
            theme={theme}
            profile={activeProfile}
            onUpdateProfile={updateActiveProfile}
          />
        )}

        {ready && activeProfile && activeTab === 'export' && (
          <ExportScreen
            theme={theme}
            profile={activeProfile}
            onDownloadPdf={handleDownloadPdf}
            onDownloadDocx={handleDownloadDocx}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onSwitchTrack={() => setTrackModal({ visible: true, mode: 'switch' })}
            onLoadSample={handleLoadSample}
            onClearDraft={handleClearDraft}
          />
        )}
      </View>

      {/* Clean Monochrome Bottom Navigation */}
      <View style={styles.tabBar}>
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <Pressable
              key={id}
              style={styles.tabBtn}
              onPress={() => setActiveTab(id)}
            >
              <View style={[styles.tabIndicator, active && styles.tabIndicatorActive]} />
              <Icon size={19} color={active ? theme.ink : theme.inkMuted} />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TrackPickerModal
        visible={trackModal.visible}
        mode={trackModal.mode}
        theme={theme}
        onSelectTrack={handleSelectTrack}
        onClose={() => setTrackModal({ visible: false, mode: 'new' })}
      />

      <ConfirmModal
        visible={Boolean(confirmState)}
        theme={theme}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        onConfirm={() => confirmState?.onConfirm?.()}
        onCancel={() => setConfirmState(null)}
      />

      <Toast theme={theme} toast={toast} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}
