import { StyleSheet } from 'react-native';

export const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      height: 58,
      backgroundColor: theme.bgSurface,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    left: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
      minWidth: 0,
    },
    logoBox: {
      width: 30,
      height: 30,
      borderRadius: 7,
      backgroundColor: theme.primaryBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoText: {
      color: theme.primaryText,
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: -0.5,
    },
    titleWrap: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.ink,
      letterSpacing: -0.3,
    },
    subRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 1,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 99,
      backgroundColor: theme.success,
    },
    subText: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.inkMuted,
    },
    right: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    iconBtn: {
      width: 36,
      height: 36,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.bgSubtle,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
