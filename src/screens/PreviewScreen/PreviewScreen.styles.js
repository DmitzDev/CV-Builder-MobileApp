import { StyleSheet } from 'react-native';

export const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.bgApp,
    },
    controlsBar: {
      backgroundColor: theme.bgSurface,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      paddingHorizontal: 14,
      paddingVertical: 10,
      gap: 8,
    },
    toggleRow: {
      alignSelf: 'flex-end',
    },
    toggleStyleBtn: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.inkMuted,
    },
    chipRow: {
      flexDirection: 'row',
      gap: 6,
    },
    chip: {
      flex: 1,
      paddingVertical: 7,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.bgSubtle,
      alignItems: 'center',
    },
    chipActive: {
      backgroundColor: theme.primaryBg,
      borderColor: theme.primaryBg,
    },
    chipText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.inkBody,
    },
    chipTextActive: {
      color: theme.primaryText,
    },
    subRowLabel: {
      fontSize: 10.5,
      fontWeight: '800',
      letterSpacing: 0.8,
      color: theme.inkMuted,
      textTransform: 'uppercase',
      marginTop: 2,
    },
    webWrap: {
      flex: 1,
      backgroundColor: theme.canvasBg,
    },
    webview: {
      flex: 1,
      backgroundColor: theme.canvasBg,
    },
  });
