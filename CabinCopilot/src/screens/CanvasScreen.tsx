import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { TopAppBar, TOP_APP_BAR_HEIGHT } from '../components/TopAppBar';
import { Colors, Typography, Spacing } from '../theme';

// ─── Animated press wrapper ───────────────────────────────────────────────────

function PressCard({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 50 }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();

  if (!onPress) {
    return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
  }

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

// ─── User message ─────────────────────────────────────────────────────────────

function UserMessage({ text, time }: { text: string; time: string }) {
  return (
    <View style={styles.userMsgWrapper}>
      <View style={styles.userBubble}>
        <Text style={styles.userBubbleText}>{text}</Text>
      </View>
      <Text style={styles.timestamp}>{time}</Text>
    </View>
  );
}

// ─── Agent bubble ─────────────────────────────────────────────────────────────

function AgentTextBubble({ text }: { text: string }) {
  return (
    <View style={styles.agentBubble}>
      <View style={styles.agentHeader}>
        <View style={styles.agentAvatarDot} />
        <Text style={styles.agentLabel}>Copilot</Text>
      </View>
      <Text style={styles.agentBubbleText}>{text}</Text>
    </View>
  );
}

// ─── Checklist card ───────────────────────────────────────────────────────────

interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

function ChecklistCard({ title, items: initialItems }: { title: string; items: ChecklistItem[] }) {
  const [items, setItems] = useState(initialItems);

  const toggle = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }, []);

  return (
    <View style={styles.card}>
      <View style={styles.cardTitleRow}>
        <MaterialIcons name="playlist-add-check" size={20} color={Colors.primary} />
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      {items.map((item, i) => (
        <ChecklistRow
          key={item.id}
          item={item}
          onToggle={() => toggle(item.id)}
          isLast={i === items.length - 1}
        />
      ))}
    </View>
  );
}

function ChecklistRow({
  item,
  onToggle,
  isLast,
}: {
  item: ChecklistItem;
  onToggle: () => void;
  isLast: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 80 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 80 }),
    ]).start();
    onToggle();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.85}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.done }}
    >
      <Animated.View
        style={[
          styles.checklistItem,
          item.done && styles.checklistItemDone,
          !isLast && styles.checklistItemSpacing,
          { transform: [{ scale }] },
        ]}
      >
        {item.done ? (
          <MaterialIcons name="check-circle" size={22} color={Colors.primary} />
        ) : (
          <View style={styles.checkCircle} />
        )}
        <Text style={[styles.checklistLabel, item.done && styles.checklistLabelDone]}>
          {item.label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── Citation card ────────────────────────────────────────────────────────────

function CitationCard({
  source,
  quote,
  onViewFull,
}: {
  source: string;
  quote: string;
  onViewFull?: () => void;
}) {
  return (
    <View style={styles.citationCard}>
      <View style={styles.citationIconWrapper}>
        <MaterialIcons name="import-contacts" size={18} color={Colors.secondary} />
      </View>
      <View style={styles.citationBody}>
        <Text style={styles.citationLabel}>SOURCE MATERIAL</Text>
        <Text style={styles.citationQuote}>"{quote}"</Text>
        <TouchableOpacity
          style={styles.citationLink}
          onPress={onViewFull}
          activeOpacity={0.7}
        >
          <Text style={styles.citationLinkText}>{source}</Text>
          <MaterialIcons name="arrow-forward" size={13} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Draft report card ────────────────────────────────────────────────────────

interface ReportField {
  label: string;
  value: string;
}

function DraftReportCard({
  title,
  fields,
  onComplete,
}: {
  title: string;
  fields: ReportField[];
  onComplete?: () => void;
}) {
  return (
    <View style={styles.reportCard}>
      <View style={styles.reportCardHeader}>
        <View style={styles.reportCardTitleRow}>
          <MaterialIcons name="description" size={18} color={Colors.primary} />
          <Text style={styles.cardTitle}>{title}</Text>
        </View>
        <View style={styles.activeBadge}>
          <Text style={styles.activeBadgeText}>Active</Text>
        </View>
      </View>

      <View style={styles.reportFieldsGrid}>
        {fields.map((f) => (
          <View key={f.label} style={styles.reportField}>
            <Text style={styles.reportFieldLabel}>{f.label}</Text>
            <View style={styles.reportFieldValue}>
              <Text style={styles.reportFieldValueText}>{f.value}</Text>
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={onComplete}
        activeOpacity={0.85}
      >
        <MaterialIcons name="edit" size={17} color={Colors.onPrimary} />
        <Text style={styles.primaryButtonText}>Complete Report</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Demo data ────────────────────────────────────────────────────────────────

const DEMO_CHECKLIST: ChecklistItem[] = [
  { id: '1', label: 'Administer oxygen', done: true },
  { id: '2', label: 'Position passenger horizontally', done: false },
  { id: '3', label: 'Monitor vitals every 2 minutes', done: false },
];

const DEMO_REPORT_FIELDS: ReportField[] = [
  { label: 'Seat', value: '12A' },
  { label: 'Event Type', value: 'Syncope' },
];

// ─── Main screen ──────────────────────────────────────────────────────────────

export function CanvasScreen() {
  const insets = useSafeAreaInsets();
  const [inputText, setInputText] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const onFocus = () => {
    setInputFocused(true);
    Animated.timing(borderAnim, { toValue: 1, duration: 180, useNativeDriver: false }).start();
  };
  const onBlur = () => {
    setInputFocused(false);
    Animated.timing(borderAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.outlineVariant, Colors.primary],
  });

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <TopAppBar />

      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        showsVerticalScrollIndicator={false}
      >
        {/* User message */}
        <UserMessage text="Passenger in 12A fainted, we gave oxygen." time="10:42 AM" />

        {/* Agent response cluster */}
        <View style={styles.agentCluster}>
          <AgentTextBubble text="Acknowledged. I've retrieved the First Aid SOP for Syncope (Fainting) and Oxygen Administration. I've also started a preliminary incident report." />

          <View style={styles.cardSpacing}>
            <ChecklistCard title="Immediate Actions" items={DEMO_CHECKLIST} />
          </View>

          <View style={styles.cardSpacing}>
            <CitationCard
              source="View Full Section"
              quote="From Cabin Crew Manual Section 4.2: First Aid — Fainting."
            />
          </View>

          <View style={styles.cardSpacing}>
            <DraftReportCard
              title="Draft Incident Report"
              fields={DEMO_REPORT_FIELDS}
            />
          </View>
        </View>
      </ScrollView>

      {/* Input zone */}
      <View style={[styles.inputZone, { paddingBottom: insets.bottom + 8 }]}>
        <TouchableOpacity
          style={styles.cameraButton}
          activeOpacity={0.75}
          accessibilityLabel="Camera"
        >
          <MaterialIcons name="photo-camera" size={21} color={Colors.onSurfaceVariant} />
        </TouchableOpacity>

        <Animated.View style={[styles.textInputWrapper, { borderColor }]}>
          <TextInput
            style={styles.textInput}
            placeholder="Describe the situation..."
            placeholderTextColor={Colors.onSurfaceVariant}
            value={inputText}
            onChangeText={setInputText}
            onFocus={onFocus}
            onBlur={onBlur}
            multiline
            maxLength={500}
          />
        </Animated.View>

        <TouchableOpacity
          style={styles.micButton}
          activeOpacity={0.85}
          accessibilityLabel="Voice input"
        >
          <MaterialIcons name="mic" size={21} color={Colors.onPrimary} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const CARD_INDENT = 20;

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },

  scrollContent: {
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: Spacing.stackLg,
    paddingBottom: Spacing.stackLg,
  },

  // ── User message
  userMsgWrapper: { alignItems: 'flex-end', marginBottom: Spacing.stackLg },
  userBubble: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: Spacing.borderRadiusXl,
    borderTopRightRadius: Spacing.borderRadiusSm,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: '82%',
    shadowColor: Colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  userBubbleText: { ...Typography.bodyMd, color: Colors.onPrimaryContainer },
  timestamp: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    marginTop: 5,
    marginRight: 2,
  },

  // ── Agent cluster
  agentCluster: {},

  // ── Agent bubble
  agentBubble: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusXl,
    borderTopLeftRadius: Spacing.borderRadiusSm,
    paddingHorizontal: 16,
    paddingVertical: 14,
    maxWidth: '88%',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    marginBottom: Spacing.stackMd,
  },
  agentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  agentAvatarDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginRight: 8,
  },
  agentLabel: {
    ...Typography.labelSm,
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  agentBubbleText: { ...Typography.bodyMd, color: Colors.onSurface },

  // ── Card indent wrapper
  cardSpacing: {
    marginLeft: CARD_INDENT,
    marginBottom: Spacing.stackMd,
  },

  // ── Shared card base
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusXl,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    ...Typography.headlineMd,
    color: Colors.primary,
    marginLeft: 8,
  },

  // ── Checklist
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: Spacing.borderRadiusLg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  checklistItemDone: {
    backgroundColor: Colors.surfaceContainerLow,
    borderColor: Colors.outlineVariant,
  },
  checklistItemSpacing: {
    marginBottom: 6,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.outline,
    marginRight: 12,
  },
  checklistLabel: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
    fontWeight: '600',
    flex: 1,
    marginLeft: 0,
  },
  checklistLabelDone: {
    textDecorationLine: 'line-through',
    opacity: 0.55,
    fontWeight: '400',
  },

  // ── Citation
  citationCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    borderRadius: Spacing.borderRadiusXl,
    padding: 16,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  citationIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: Spacing.borderRadiusFull,
    backgroundColor: Colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  citationBody: { flex: 1 },
  citationLabel: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  citationQuote: {
    ...Typography.citationText,
    color: Colors.onSurface,
    fontStyle: 'italic',
  },
  citationLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  citationLinkText: {
    ...Typography.labelSm,
    color: Colors.primary,
    marginRight: 4,
  },

  // ── Report card
  reportCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: Colors.primaryFixed,
    borderRadius: Spacing.borderRadiusXl,
    padding: 16,
    shadowColor: Colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  reportCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  reportCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  activeBadge: {
    backgroundColor: Colors.errorContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Spacing.borderRadiusFull,
  },
  activeBadgeText: { ...Typography.labelSm, color: Colors.onErrorContainer },
  reportFieldsGrid: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  reportField: {
    flex: 1,
    marginRight: 12,
  },
  reportFieldLabel: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    marginBottom: 6,
  },
  reportFieldValue: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Spacing.borderRadiusLg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  reportFieldValueText: { ...Typography.bodyMd, color: Colors.onSurface },

  // ── Primary button
  primaryButton: {
    height: Spacing.touchTargetMin,
    backgroundColor: Colors.primary,
    borderRadius: Spacing.borderRadiusLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    ...Typography.bodyMd,
    color: Colors.onPrimary,
    fontWeight: '600',
    marginLeft: 8,
  },

  // ── Input zone
  inputZone: {
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 10,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.outlineVariant,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
    elevation: 4,
  },
  cameraButton: {
    width: Spacing.touchTargetMin,
    height: Spacing.touchTargetMin,
    borderRadius: Spacing.borderRadiusFull,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.outlineVariant,
    marginRight: 8,
    marginBottom: 2,
  },
  textInputWrapper: {
    flex: 1,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderRadius: Spacing.borderRadiusXl,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: Spacing.touchTargetMin,
    justifyContent: 'center',
    marginRight: 8,
  },
  textInput: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
    maxHeight: 120,
    padding: 0,
  },
  micButton: {
    width: Spacing.touchTargetMin,
    height: Spacing.touchTargetMin,
    borderRadius: Spacing.borderRadiusFull,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
    marginBottom: 2,
  },
});
