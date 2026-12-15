import { StyleSheet } from 'react-native';

export const createStyles = (theme) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: theme.backdrop,
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: theme.bgSurface,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      borderTopWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 28,
      maxHeight: '88%',
    },
    handle: {
      width: 36,
      height: 4,
      borderRadius: 99,
      backgroundColor: theme.borderStrong,
      alignSelf: 'center',
      marginBottom: 14,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    heading: {
      fontSize: 19,
      fontWeight: '800',
      color: theme.ink,
      letterSpacing: -0.4,
    },
    closeBtn: {
      width: 34,
      height: 34,
      borderRadius: 9,
      backgroundColor: theme.bgSubtle,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sub: {
      fontSize: 13,
      color: theme.inkMuted,
      lineHeight: 19,
      marginBottom: 14,
    },
    toggleRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 14,
    },
    toggleBtn: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.bgSubtle,
      alignItems: 'center',
    },
    toggleBtnActive: {
      backgroundColor: theme.primaryBg,
      borderColor: theme.primaryBg,
    },
    toggleText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.inkBody,
    },
    toggleTextActive: {
      color: theme.primaryText,
    },
    list: {
      gap: 10,
      paddingBottom: 10,
    },
    card: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
      padding: 14,
      backgroundColor: theme.bgSubtle,
    },
    cardActive: {
      borderWidth: 1.5,
      borderColor: theme.activeBorder,
      backgroundColor: theme.activeSurface,
    },
    cardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 5,
    },
    cardTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.ink,
    },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 99,
      backgroundColor: theme.badgeBg,
      borderWidth: 1,
      borderColor: theme.border,
    },
    badgeActive: {
      backgroundColor: theme.primaryBg,
      borderColor: theme.primaryBg,
    },
    badgeText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: theme.inkMuted,
    },
    badgeTextActive: {
      color: theme.primaryText,
      fontWeight: '800',
    },
    cardDesc: {
      fontSize: 12.5,
      color: theme.inkMuted,
      lineHeight: 18,
    },
  });
