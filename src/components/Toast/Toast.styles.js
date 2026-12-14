import { StyleSheet } from 'react-native';

export const createStyles = (theme) =>
  StyleSheet.create({
    wrap: {
      position: 'absolute',
      left: 16,
      right: 16,
      bottom: 76,
      alignItems: 'center',
      zIndex: 100,
      pointerEvents: 'none',
    },
    pill: {
      backgroundColor: theme.ink,
      paddingHorizontal: 16,
      paddingVertical: 11,
      borderRadius: 12,
      maxWidth: '94%',
      borderWidth: 1,
      borderColor: theme.borderStrong,
      shadowColor: '#000',
      shadowOpacity: 0.22,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },
    pillError: {
      backgroundColor: '#991b1b',
      borderColor: '#dc2626',
    },
    text: {
      color: theme.mode === 'dark' ? '#09090b' : '#ffffff',
      fontSize: 13,
      fontWeight: '700',
      textAlign: 'center',
    },
    textError: {
      color: '#ffffff',
    },
  });
