import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { TopAppBar } from '../components/TopAppBar';
import { Colors, Typography, Spacing } from '../theme';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Category {
  id: string;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  bgColor: string;
  iconColor: string;
}

interface Manual {
  id: string;
  title: string;
  updatedAt: string;
  version: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const CATEGORIES: Category[] = [
  {
    id: 'safety',
    label: 'Safety & Emergency',
    icon: 'warning',
    bgColor: Colors.errorContainer,
    iconColor: Colors.onErrorContainer,
  },
  {
    id: 'firstaid',
    label: 'First Aid',
    icon: 'medical-services',
    bgColor: Colors.secondaryContainer,
    iconColor: Colors.onSecondaryContainer,
  },
  {
    id: 'sop',
    label: 'Standard Operating Procedures',
    icon: 'import-contacts',
    bgColor: Colors.primaryFixed,
    iconColor: Colors.onPrimaryFixed,
  },
  {
    id: 'security',
    label: 'Security',
    icon: 'security',
    bgColor: Colors.tertiaryFixed,
    iconColor: Colors.onTertiaryFixed,
  },
];

const MANUALS: Manual[] = [
  {
    id: '1',
    title: 'B737 Cabin Crew Operations Manual',
    updatedAt: 'Updated 2 days ago',
    version: 'V. 2.4.1',
  },
  {
    id: '2',
    title: 'Emergency Procedures Quick Reference',
    updatedAt: 'Updated 1 week ago',
    version: 'V. 1.8',
  },
  {
    id: '3',
    title: 'In-flight Medical Protocol Guide',
    updatedAt: 'Updated 1 month ago',
    version: 'V. 3.0',
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function CategoryCard({ category }: { category: Category }) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, speed: 60 }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 60 }).start();

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={category.label}
    >
      <Animated.View style={[styles.categoryCard, { transform: [{ scale }] }]}>
        <View style={[styles.categoryIconWrapper, { backgroundColor: category.bgColor }]}>
          <MaterialIcons name={category.icon} size={22} color={category.iconColor} />
        </View>
        <Text style={styles.categoryLabel}>{category.label}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

function ManualRow({ manual, isLast }: { manual: Manual; isLast: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 60 }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 60 }).start();

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={manual.title}
    >
      <Animated.View
        style={[
          styles.manualRow,
          !isLast && styles.manualRowSpacing,
          { transform: [{ scale }] },
        ]}
      >
        <View style={styles.manualLeft}>
          <View style={styles.manualIconWrapper}>
            <MaterialIcons name="picture-as-pdf" size={20} color={Colors.error} />
          </View>
          <View style={styles.manualInfo}>
            <Text style={styles.manualTitle}>{manual.title}</Text>
            <Text style={styles.manualMeta}>
              {manual.updatedAt} · {manual.version}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.downloadButton}
          activeOpacity={0.7}
          accessibilityLabel={`Download ${manual.title}`}
        >
          <MaterialIcons name="download" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const onFocus = () => {
    setSearchFocused(true);
    Animated.timing(borderAnim, { toValue: 1, duration: 180, useNativeDriver: false }).start();
  };
  const onBlur = () => {
    setSearchFocused(false);
    Animated.timing(borderAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.outlineVariant, Colors.primary],
  });

  const filteredManuals = MANUALS.filter((m) =>
    m.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <TopAppBar />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Page header */}
        <Text style={styles.pageTitle}>Library & Sources</Text>
        <Text style={styles.pageSubtitle}>Manuals, SOPs, and regulations — all offline.</Text>

        {/* Search */}
        <Animated.View style={[styles.searchWrapper, { borderColor }]}>
          <MaterialIcons
            name="search"
            size={20}
            color={searchFocused ? Colors.primary : Colors.onSurfaceVariant}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search manuals, SOPs, or regulations."
            placeholderTextColor={Colors.onSurfaceVariant}
            value={query}
            onChangeText={setQuery}
            onFocus={onFocus}
            onBlur={onBlur}
            returnKeyType="search"
            accessibilityLabel="Search library"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} activeOpacity={0.7}>
              <MaterialIcons name="close" size={18} color={Colors.onSurfaceVariant} />
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Categories */}
        <View>
          <Text style={styles.sectionTitle}>Browse by Category</Text>
          <View style={styles.categoriesGrid}>
            {CATEGORIES.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </View>
        </View>

        {/* Manuals list */}
        <View>
          <Text style={styles.sectionTitle}>Recent Manuals</Text>
          <View style={styles.manualsCard}>
            {filteredManuals.length > 0 ? (
              filteredManuals.map((m, i) => (
                <ManualRow key={m.id} manual={m} isLast={i === filteredManuals.length - 1} />
              ))
            ) : (
              <View style={styles.emptyState}>
                <MaterialIcons name="search-off" size={32} color={Colors.outlineVariant} />
                <Text style={styles.emptyText}>No manuals match your search.</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: Colors.background },

  scrollContent: {
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: Spacing.stackLg,
    paddingBottom: Spacing.stackLg,
  },

  // Page header
  pageTitle: {
    ...Typography.headlineLg,
    color: Colors.onBackground,
    marginBottom: 4,
  },
  pageSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    marginBottom: Spacing.stackLg,
  },

  // Search
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderRadius: Spacing.borderRadiusXl,
    paddingHorizontal: 14,
    minHeight: Spacing.touchTargetMin,
    marginBottom: Spacing.stackLg,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  searchIcon: { marginRight: 10 },
  searchInput: {
    flex: 1,
    ...Typography.bodyMd,
    color: Colors.onSurface,
    paddingVertical: 12,
  },

  // Section title
  sectionTitle: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
    marginBottom: Spacing.stackMd,
  },

  // Categories
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: Spacing.stackLg,
  },
  categoryCard: {
    width: '47%',
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusXl,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 116,
    margin: '1.5%',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  categoryIconWrapper: {
    width: 46,
    height: 46,
    borderRadius: Spacing.borderRadiusFull,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  categoryLabel: {
    ...Typography.labelSm,
    color: Colors.onSurface,
    textAlign: 'center',
    lineHeight: 16,
  },

  // Manuals — grouped in a single card
  manualsCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusXl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
    marginBottom: Spacing.stackLg,
  },
  manualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  manualRowSpacing: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.outlineVariant,
  },
  manualLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  manualIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: Spacing.borderRadiusLg,
    backgroundColor: Colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  manualInfo: { flex: 1 },
  manualTitle: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
    fontWeight: '600',
    marginBottom: 3,
  },
  manualMeta: { ...Typography.labelSm, color: Colors.onSurfaceVariant },
  downloadButton: {
    width: Spacing.touchTargetMin,
    height: Spacing.touchTargetMin,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    marginTop: 8,
  },
});
