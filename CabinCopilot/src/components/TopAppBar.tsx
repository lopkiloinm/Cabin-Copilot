import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../theme';

interface TopAppBarProps {
  showMenu?: boolean;
  onMenuPress?: () => void;
}

export const TOP_APP_BAR_HEIGHT = Spacing.touchTargetMin;

export function TopAppBar({ showMenu = true, onMenuPress }: TopAppBarProps) {
  const insets = useSafeAreaInsets();
  const totalHeight = TOP_APP_BAR_HEIGHT + insets.top;

  return (
    <View style={[styles.container, { height: totalHeight, paddingTop: insets.top }]}>
      <View style={styles.inner}>
        <View style={styles.left}>
          {showMenu && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onMenuPress}
              activeOpacity={0.7}
              accessibilityLabel="Menu"
            >
              <MaterialIcons name="menu" size={24} color={Colors.onSurfaceVariant} />
            </TouchableOpacity>
          )}
          <Text style={styles.title}>Cabin Copilot</Text>
        </View>

        <View style={styles.right}>
          <View style={styles.offlinePill}>
            <View style={styles.offlineDot} />
            <Text style={styles.offlineLabel}>Offline</Text>
          </View>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            accessibilityLabel="Connection status"
          >
            <MaterialIcons name="cloud-off" size={22} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.outlineVariant,
    zIndex: 100,
    // subtle shadow for depth
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  inner: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.marginMobile,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  title: {
    ...Typography.headlineMd,
    color: Colors.primary,
  },
  iconButton: {
    width: Spacing.touchTargetMin,
    height: Spacing.touchTargetMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.borderRadiusFull,
  },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceContainerHigh,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Spacing.borderRadiusFull,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
  },
  offlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.secondary,
  },
  offlineLabel: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
});
