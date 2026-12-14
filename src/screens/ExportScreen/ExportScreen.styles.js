import { StyleSheet } from 'react-native';

export const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.bgApp,
    },
    content: {
      padding: 16,
      paddingBottom: 32,
      gap: 14,
    },
    card: {
      backgroundColor: theme.bgSurface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 16,
      gap: 10,
    },
    sectionTitle: {
      fontSize: 11.5,
      fontWeight: '800',
      letterSpacing: 1,
      color: theme.inkMuted,
      textTransform: 'uppercase',
    },
    primaryAction: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.primaryBg,
      borderRadius: 12,
      padding: 15,
    },
    primaryLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
    },
    primaryTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.primaryText,
    },
    primarySub: {
      fontSize: 12,
      color: theme.mode === 'dark' ? '#52525b' : '#a1a1aa',
      marginTop: 2,
    },
    rowAction: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.bgSubtle,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 13,
    },
    rowLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
    },
    rowTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.ink,
    },
    rowSub: {
      fontSize: 11.5,
      color: theme.inkMuted,
      marginTop: 1,
    },
    dangerRow: {
      borderColor: theme.danger,
      backgroundColor: theme.dangerSoft,
    },
    dangerTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.danger,
    },
    offlineBox: {
      backgroundColor: theme.bgSubtle,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 14,
      gap: 4,
    },
    offlineTitle: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.ink,
    },
    offlineDesc: {
      fontSize: 12,
      color: theme.inkMuted,
      lineHeight: 18,
    },
    footer: {
      textAlign: 'center',
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.6,
      color: theme.inkMuted,
      marginTop: 6,
      textTransform: 'uppercase',
    },
  });
