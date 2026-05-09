import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { CanvasScreen } from '../screens/CanvasScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { LogsScreen } from '../screens/LogsScreen';
import { Colors, Typography, Spacing } from '../theme';

const Tab = createBottomTabNavigator();

type TabItem = {
  name: string;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
};

const TAB_ITEMS: TabItem[] = [
  { name: 'Canvas',  label: 'Canvas',  icon: 'dashboard'     },
  { name: 'Library', label: 'Library', icon: 'local-library'  },
  { name: 'Logs',    label: 'Logs',    icon: 'history'        },
];

// Animated tab pill — scales in when focused
function TabButton({
  item,
  isFocused,
  onPress,
  accessibilityLabel,
}: {
  item: TabItem;
  isFocused: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  const scale = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  const iconColor = useRef(
    new Animated.Value(isFocused ? 1 : 0)
  ).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: isFocused ? 1 : 0,
      useNativeDriver: true,
      tension: 300,
      friction: 20,
    }).start();
    Animated.timing(iconColor, {
      toValue: isFocused ? 1 : 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
  }, [isFocused]);

  const pillOpacity = scale.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const pillScaleX = scale.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const color = iconColor.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.onSurfaceVariant, Colors.onPrimaryContainer],
  });

  return (
    <TouchableOpacity
      style={styles.tabItem}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={accessibilityLabel ?? item.label}
    >
      {/* Animated pill background */}
      <Animated.View
        style={[
          styles.tabPill,
          { opacity: pillOpacity, transform: [{ scaleX: pillScaleX }] },
        ]}
      />
      <Animated.Text
        style={[
          styles.tabIcon,
          // We use a wrapper so the icon color animates
        ]}
      >
        <MaterialIcons
          name={item.icon}
          size={22}
          color={isFocused ? Colors.onPrimaryContainer : Colors.onSurfaceVariant}
        />
      </Animated.Text>
      <Animated.Text
        style={[
          styles.tabLabel,
          { color },
        ]}
      >
        {item.label}
      </Animated.Text>
    </TouchableOpacity>
  );
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const item = TAB_ITEMS[index];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TabButton
            key={route.key}
            item={item}
            isFocused={isFocused}
            onPress={onPress}
            accessibilityLabel={options.tabBarAccessibilityLabel}
          />
        );
      })}
    </View>
  );
}

export function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Canvas"  component={CanvasScreen}  />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Logs"    component={LogsScreen}    />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.outlineVariant,
    paddingTop: 6,
    // shadow
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    minHeight: Spacing.touchTargetMin,
    position: 'relative',
  },
  tabPill: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    bottom: 0,
    backgroundColor: Colors.primaryContainer,
    borderRadius: Spacing.borderRadiusFull,
  },
  tabIcon: {
    // wrapper for icon — keeps it above the pill
    zIndex: 1,
  },
  tabLabel: {
    ...Typography.labelSm,
    marginTop: 2,
    zIndex: 1,
  },
});
