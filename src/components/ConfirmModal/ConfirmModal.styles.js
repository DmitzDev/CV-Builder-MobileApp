import { StyleSheet } from 'react-native';

export const createStyles = (theme) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(9, 9, 11, 0.56)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: theme.bgSurface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 20,
    },
    title: {
      fontSize: 17,
      fontWeight: '800',
      color: theme.ink,
      marginBottom: 8,
    },
    message: {
      fontSize: 13.5,
      color: theme.inkMuted,
      lineHeight: 20,
      marginBottom: 20,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
    },
    cancelBtn: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.bgSubtle,
    },
    cancelText: {
      fontSize: 13.5,
      fontWeight: '700',
      color: theme.inkBody,
    },
    confirmBtn: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 9,
      backgroundColor: theme.danger,
    },
    confirmText: {
      fontSize: 13.5,
      fontWeight: '700',
      color: '#ffffff',
    },
  });
