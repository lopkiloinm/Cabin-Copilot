import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { TopAppBar } from '../components/TopAppBar';
import { Colors, Typography, Spacing } from '../theme';

// ─── Types ────────────────────────────────────────────────────────────────────

type Priority = 'high' | 'routine';
type Tab = 'pending' | 'completed' | 'sync';

interface PendingReport {
  id: string;
  priority: Priority;
  title: string;
  time: string;
  summary: string;
  missingFields?: string[];
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const PENDING_REPORTS: PendingReport[] = [
  {
    id: '1',
    priority: 'high',
    title: 'Medical Incident: Seat 12A Fainting',
    time: '14:32 UTC',
    summary:
      'Passenger in 12A reported feeling lightheaded. Administered oxygen via portable bottle. Passenger regained full consciousness after 5 minutes. Monitored vitals; blood pressure stabilized.',
    missingFields: ['MedLink Authorization Code', 'Witness Signature (Seat 12B)'],
  },
  {
    id: '2',
    priority: 'routine',
    title: 'Galley Equipment Fault: Oven 3',
    time: '11:15 UTC',
    summary:
      'Oven 3 in forward galley failing to reach target temperature. Tagged inoperative and circuit breaker pulled. No safety risk identified.',
  },
  {
    id: '3',
    priority: 'routine',
    title: 'Pre-Flight Security Sweep Log',
    time: '08:00 UTC',
    summary:
      'Initial sweep completed. All zones verified secure. Awaiting final sign-off from Captain prior to boarding commencement.',
  },
];

const COMPLETED_CHECKLISTS = [
  { id: '1', title: 'Boarding Checklist', completedAt: '09:15 UTC', items: 12 },
  { id: '2', title: 'Pre-Departure Safety Demo', completedAt: '09:45 UTC', items: 8 },
  { id: '3', title: 'Cruise Service Checklist', completedAt: '11:30 UTC', items: 15 },
];

const SYNC_ROWS = [
  { icon: 'cloud-off' as const,  label: 'Last sync attempt', value: 'Never'     },
  { icon: 'pending'   as const,  label: 'Pending uploads',   value: '3 reports' },
  { icon: 'storage'   as const,  label: 'Local storage used', value: '12.4 MB'  },
];

// ─── Animated press helper ────────────────────────────────────────────────────

function usePressScale(toValue = 0.97) {
  const scale = useRef(new Animated.Value(1)).current;
  const onPressIn = () =>
    Animated.spring(scale, { toValue, useNativeDriver: true, speed: 60 }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 60 }).start();
  return { scale, onPressIn, onPressOut };
}

// ─── Sync banner ──────────────────────────────────────────────────────────────

function SyncBanner() {
  return (
    <View style={styles.syncBanner}>
      <View style={styles.syncIconWrapper}>
        <MaterialIcons name="cloud-off" size={20} color={Colors.secondary} />
      </View>
      <View style={styles.syncInfo}>
        <Text style={styles.syncTitle}>Offline Mode Active</Text>
        <Text style={styles.syncSubtitle}>All data stored locally. Syncing when online.</Text>
      </View>
      <TouchableOpacity style={styles.forceSyncButton} activeOpacity={0.8}>
        <Text style={styles.forceSyncText}>Force Sync</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Pending report card ──────────────────────────────────────────────────────

function PendingReportCard({ report }: { report: PendingReport }) {
  const isHigh = report.priority === 'high';
  const { scale, onPressIn, onPressOut } = usePressScale(0.98);

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
    >
      <Animated.View style={[styles.reportCard, { transform: [{ scale }] }]}>
        {/* Priority stripe */}
        {isHigh && <View style={styles.priorityStripe} />}

        <View style={styles.reportCardInner}>
          {/* Header row */}
          <View style={styles.reportCardHeader}>
            <View style={styles.reportCardHeaderLeft}>
              <View
                style={[
                  styles.priorityBadge,
                  isHigh ? styles.priorityBadgeHigh : styles.priorityBadgeRoutine,
                ]}
              >
                <Text
                  style={[
                    styles.priorityBadgeText,
                    isHigh ? styles.priorityBadgeTextHigh : styles.priorityBadgeTextRoutine,
                  ]}
                >
                  {isHigh ? 'High Priority' : 'Routine'}
                </Text>
              </View>
              <Text style={styles.reportTitle}>{report.title}</Text>
            </View>
            <Text style={styles.reportTime}>{report.time}</Text>
          </View>

          {/* Summary */}
          <Text style={styles.reportSummary} numberOfLines={3}>
            {report.summary}
          </Text>

          {/* Missing fields */}
          {report.missingFields && report.missingFields.length > 0 && (
            <View style={styles.missingFieldsBox}>
              <View style={styles.missingFieldsHeader}>
                <MaterialIcons name="error-outline" size={14} color={Colors.secondary} />
                <Text style={styles.missingFieldsTitle}>REQUIRED FIELDS MISSING</Text>
              </View>
              {report.missingFields.map((f) => (
                <Text key={f} style={styles.missingFieldItem}>· {f}</Text>
              ))}
            </View>
          )}

          {/* Action */}
          <View style={styles.reportActions}>
            {isHigh ? (
              <TouchableOpacity style={styles.primaryButton} activeOpacity={0.85}>
                <Text style={styles.primaryButtonText}>Review & Submit</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.outlineButton} activeOpacity={0.85}>
                <Text style={styles.outlineButtonText}>Edit Draft</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── Completed checklist row ──────────────────────────────────────────────────

function CompletedChecklistRow({
  item,
  isLast,
}: {
  item: { id: string; title: string; completedAt: string; items: number };
  isLast: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.completedRow, !isLast && styles.completedRowBorder]}
      activeOpacity={0.75}
    >
      <View style={styles.completedIconWrapper}>
        <MaterialIcons name="check-circle" size={20} color={Colors.primary} />
      </View>
      <View style={styles.completedInfo}>
        <Text style={styles.completedTitle}>{item.title}</Text>
        <Text style={styles.completedMeta}>
          {item.completedAt} · {item.items} items
        </Text>
      </View>
      <MaterialIcons name="chevron-right" size={22} color={Colors.outlineVariant} />
    </TouchableOpacity>
  );
}

// ─── Sync status tab ──────────────────────────────────────────────────────────

function SyncStatusTab() {
  return (
    <View style={styles.syncStatusCard}>
      {SYNC_ROWS.map((row, i) => (
        <View
          key={row.label}
          style={[
            styles.syncStatusRow,
            i < SYNC_ROWS.length - 1 && styles.syncStatusRowBorder,
          ]}
        >
          <View style={styles.syncStatusIconWrapper}>
            <MaterialIcons name={row.icon} size={18} color={Colors.secondary} />
          </View>
          <Text style={styles.syncStatusLabel}>{row.label}</Text>
          <Text style={styles.syncStatusValue}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Tab bar ──────────────────────────────────────────────────────────────────

const TABS: { key: Tab; label: string }[] = [
  { key: 'pending',   label: 'Pending (3)'       },
  { key: 'completed', label: 'Completed (12)'     },
  { key: 'sync',      label: 'Sync Status'        },
];

function TabBar({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
}) {
  return (
    <View style={styles.tabBar}>
      {TABS.map((tab) => {
        const isActive = active === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, isActive && styles.tabActive]}
            onPress={() => onChange(tab.key)}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export function LogsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('pending');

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
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Logs & Artifacts</Text>
          <Text style={styles.pageSubtitle}>
            Review pending reports and sync status across your devices.
          </Text>
        </View>

        {/* Sync banner */}
        <SyncBanner />

        {/* Tab bar */}
        <TabBar active={activeTab} onChange={setActiveTab} />

        {/* Tab content */}
        {activeTab === 'pending' && (
          <View>
            {PENDING_REPORTS.map((r, i) => (
              <View key={r.id} style={i < PENDING_REPORTS.length - 1 && styles.reportSpacing}>
                <PendingReportCard report={r} />
              </View>
            ))}
          </View>
        )}

        {activeTab === 'completed' && (
          <View style={styles.completedCard}>
            {COMPLETED_CHECKLISTS.map((item, i) => (
              <CompletedChecklistRow
                key={item.id}
                item={item}
                isLast={i === COMPLETED_CHECKLISTS.length - 1}
              />
            ))}
          </View>
        )}

        {activeTab === 'sync' && <SyncStatusTab />}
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
  pageHeader: { marginBottom: Spacing.stackLg },
  pageTitle: {
    ...Typography.headlineLg,
    color: Colors.primary,
    marginBottom: 4,
  },
  pageSubtitle: { ...Typography.bodyMd, color: Colors.onSurfaceVariant },

  // Sync banner
  syncBanner: {
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusXl,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.stackLg,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  syncIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: Spacing.borderRadiusFull,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  syncInfo: { flex: 1 },
  syncTitle: { ...Typography.headlineMd, color: Colors.onSurface, marginBottom: 2 },
  syncSubtitle: { ...Typography.bodyMd, color: Colors.onSurfaceVariant },
  forceSyncButton: {
    height: 38,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusLg,
  },
  forceSyncText: { ...Typography.labelSm, color: Colors.primary },

  // Tab bar
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.outlineVariant,
    marginBottom: Spacing.stackLg,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabLabel: { ...Typography.bodyMd, color: Colors.onSurfaceVariant },
  tabLabelActive: { color: Colors.primary, fontWeight: '600' },

  // Report cards
  reportSpacing: { marginBottom: Spacing.stackMd },
  reportCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusXl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  priorityStripe: {
    height: 3,
    backgroundColor: Colors.error,
  },
  reportCardInner: {
    padding: 20,
  },
  reportCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  reportCardHeaderLeft: { flex: 1, marginRight: 8 },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Spacing.borderRadiusFull,
    marginBottom: 8,
  },
  priorityBadgeHigh: { backgroundColor: Colors.errorContainer },
  priorityBadgeRoutine: { backgroundColor: Colors.surfaceContainerHigh },
  priorityBadgeText: { ...Typography.labelSm },
  priorityBadgeTextHigh: { color: Colors.onErrorContainer },
  priorityBadgeTextRoutine: { color: Colors.onSurfaceVariant },
  reportTitle: { ...Typography.headlineMd, color: Colors.onSurface },
  reportTime: { ...Typography.labelSm, color: Colors.onSurfaceVariant, marginTop: 4 },
  reportSummary: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    marginBottom: 14,
  },

  missingFieldsBox: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Spacing.borderRadiusLg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    padding: 14,
    marginBottom: 14,
  },
  missingFieldsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  missingFieldsTitle: {
    ...Typography.labelSm,
    color: Colors.secondary,
    textTransform: 'uppercase',
    marginLeft: 6,
  },
  missingFieldItem: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    marginBottom: 3,
  },

  reportActions: {},
  primaryButton: {
    height: Spacing.touchTargetMin,
    backgroundColor: Colors.primary,
    borderRadius: Spacing.borderRadiusLg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: { ...Typography.bodyMd, color: Colors.onPrimary, fontWeight: '600' },
  outlineButton: {
    height: Spacing.touchTargetMin,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusLg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineButtonText: { ...Typography.bodyMd, color: Colors.primary, fontWeight: '600' },

  // Completed checklists — grouped card
  completedCard: {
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
  },
  completedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  completedRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.outlineVariant,
  },
  completedIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: Spacing.borderRadiusFull,
    backgroundColor: Colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  completedInfo: { flex: 1 },
  completedTitle: { ...Typography.bodyMd, color: Colors.onSurface, fontWeight: '600', marginBottom: 3 },
  completedMeta: { ...Typography.labelSm, color: Colors.onSurfaceVariant },

  // Sync status
  syncStatusCard: {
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
  },
  syncStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  syncStatusRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.outlineVariant,
  },
  syncStatusIconWrapper: {
    width: 34,
    height: 34,
    borderRadius: Spacing.borderRadiusFull,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  syncStatusLabel: { ...Typography.bodyMd, color: Colors.onSurface, flex: 1 },
  syncStatusValue: { ...Typography.labelSm, color: Colors.onSurfaceVariant },
});
