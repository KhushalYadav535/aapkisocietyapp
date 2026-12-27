import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { complaintAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors, Typography } from '../../constants/Colors';
import {
  PageHeader,
  SurfaceCard,
  StatusPill,
  EmptyState,
  PrimaryButton,
} from '../../components/EditorialUI';
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Check,
  MessageSquareWarning,
} from 'lucide-react-native';

const CATEGORIES = ['GENERAL', 'PLUMBING', 'ELECTRICAL', 'SECURITY', 'HOUSEKEEPING', 'LIFT', 'PARKING', 'OTHER'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const PRIORITY_CFG: Record<string, { color: string; bg: string; label: string }> = {
  LOW: { color: '#0284C7', bg: '#F0F9FF', label: 'Low' },
  MEDIUM: { color: '#D97706', bg: '#FFFBEB', label: 'Medium' },
  HIGH: { color: '#EA580C', bg: '#FFF7ED', label: 'High' },
  URGENT: { color: '#E11D48', bg: '#FFF1F2', label: 'Urgent' },
};

const STATUS_CFG: Record<string, { color: string; bg: string; label: string; icon: any }> = {
  OPEN: { color: '#D97706', bg: '#FFFBEB', label: 'Open', icon: AlertCircle },
  IN_PROGRESS: { color: '#0284C7', bg: '#F0F9FF', label: 'In Progress', icon: Clock },
  RESOLVED: { color: '#059669', bg: '#ECFDF5', label: 'Resolved', icon: CheckCircle2 },
  CLOSED: { color: '#64748B', bg: '#F1F5F9', label: 'Closed', icon: XCircle },
};

const STAT_KEYS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;

export default function ComplaintsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'GENERAL',
    priority: 'MEDIUM',
  });

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => complaintAPI.getAll().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => complaintAPI.create(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['complaints'] });
      setShowAdd(false);
      setForm({ title: '', description: '', category: 'GENERAL', priority: 'MEDIUM' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Submitted', 'Your complaint has been raised.');
    },
    onError: () => Alert.alert('Error', 'Failed to submit. Try again.'),
  });

  const complaints: any[] = data?.complaints || [];
  const filtered =
    statusFilter === 'ALL' ? complaints : complaints.filter((c: any) => c.status === statusFilter);
  const counts: Record<string, number> = {};
  for (const key of STAT_KEYS) {
    counts[key] = complaints.filter((c: any) => c.status === key).length;
  }

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={s.scroll}
      >
        <PageHeader
          eyebrow="RESIDENT HELPDESK"
          title="Complaints & Issues"
          subtitle={`${counts['OPEN'] || 0} open · ${counts['IN_PROGRESS'] || 0} in progress`}
          rightSlot={
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowAdd(true);
              }}
              activeOpacity={0.85}
              style={[s.headerAddBtn, { backgroundColor: colors.text }]}
            >
              <Plus size={15} color={colors.surface} strokeWidth={2.5} />
              <Text style={[s.headerAddText, { color: colors.surface }]}>New</Text>
            </TouchableOpacity>
          }
        />

        {/* Stats Grid */}
        <Animated.View entering={FadeInDown.delay(60).duration(450)}>
          <View style={s.statsGrid}>
            {STAT_KEYS.map((key) => {
              const cfg = STATUS_CFG[key];
              const Icon = cfg.icon;
              const active = statusFilter === key;
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setStatusFilter(active ? 'ALL' : key);
                  }}
                  activeOpacity={0.8}
                  style={[
                    s.statCard,
                    {
                      backgroundColor: active ? colors.text : colors.surface,
                      borderColor: active ? colors.text : colors.cardBorder,
                    },
                  ]}
                >
                  <View
                    style={[
                      s.statIconCircle,
                      { backgroundColor: active ? 'rgba(255,255,255,0.16)' : cfg.bg },
                    ]}
                  >
                    <Icon size={14} color={active ? '#FFFFFF' : cfg.color} strokeWidth={2.4} />
                  </View>
                  <Text
                    style={[s.statCount, Typography.tabular, { color: active ? '#FFFFFF' : colors.text }]}
                  >
                    {counts[key] || 0}
                  </Text>
                  <Text
                    style={[
                      s.statLabel,
                      { color: active ? 'rgba(255,255,255,0.75)' : colors.textMuted },
                    ]}
                  >
                    {cfg.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>

        {/* Filter Tabs */}
        <Animated.View entering={FadeInDown.delay(110).duration(450)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
            {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((f) => {
              const active = statusFilter === f;
              return (
                <TouchableOpacity
                  key={f}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setStatusFilter(f);
                  }}
                  style={[
                    s.filterPill,
                    {
                      backgroundColor: active ? colors.text : colors.surface,
                      borderColor: active ? colors.text : colors.cardBorder,
                    },
                  ]}
                >
                  <Text style={[s.filterText, { color: active ? colors.surface : colors.textSecondary }]}>
                    {f === 'ALL' ? 'All Issues' : f.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* List */}
        {isLoading ? (
          <View style={s.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={MessageSquareWarning}
            title="No complaints found"
            subtitle="Tap '+ New' above to raise a maintenance or security issue."
          />
        ) : (
          filtered.map((c: any, i: number) => {
            const scfg = STATUS_CFG[c.status] || STATUS_CFG.OPEN;
            const pcfg = PRIORITY_CFG[c.priority] || PRIORITY_CFG.MEDIUM;
            return (
              <Animated.View key={c.id} entering={FadeInDown.delay(i * 40).duration(400)}>
                <SurfaceCard noPadding style={s.card}>
                  <View style={[s.cardBar, { backgroundColor: scfg.color }]} />
                  <View style={s.cardBody}>
                    <View style={s.ticketHeader}>
                      <Text style={[s.ticketCat, { color: colors.textMuted }]}>
                        {c.category || 'GENERAL'}
                      </Text>
                      <Text style={[s.cardDate, { color: colors.textMuted }]}>
                        {new Date(c.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </Text>
                    </View>
                    <Text style={[s.cardTitle, { color: colors.text }]} numberOfLines={2}>
                      {c.title}
                    </Text>
                    {c.description ? (
                      <Text style={[s.cardDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                        {c.description}
                      </Text>
                    ) : null}
                    <View style={s.chipRow}>
                      <StatusPill label={scfg.label} color={scfg.color} bg={scfg.bg} dot />
                      <StatusPill label={`${pcfg.label} Priority`} color={pcfg.color} bg={pcfg.bg} />
                    </View>
                    {c.resolution_notes ? (
                      <View style={[s.resolutionBox, { backgroundColor: colors.successBg }]}>
                        <Check size={13} color={colors.success} strokeWidth={2.5} />
                        <Text style={[s.resolutionText, { color: colors.success }]}>
                          {c.resolution_notes}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </SurfaceCard>
              </Animated.View>
            );
          })
        )}
      </ScrollView>

      {/* Create Modal */}
      <Modal
        visible={showAdd}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAdd(false)}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[s.modal, { backgroundColor: colors.background }]}>
            <View style={[s.modalHandle, { backgroundColor: colors.cardBorder }]} />
            <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>Raise an Issue</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Text style={[s.cancel, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.modalBody}>
              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textMuted }]}>ISSUE TITLE *</Text>
                <TextInput
                  style={[
                    s.input,
                    { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.text },
                  ]}
                  placeholder="Brief summary of the issue"
                  placeholderTextColor={colors.textMuted}
                  value={form.title}
                  onChangeText={(v) => setForm((p) => ({ ...p, title: v }))}
                />
              </View>

              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textMuted }]}>DESCRIPTION</Text>
                <TextInput
                  style={[
                    s.textarea,
                    { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.text },
                  ]}
                  placeholder="Provide additional details..."
                  placeholderTextColor={colors.textMuted}
                  value={form.description}
                  onChangeText={(v) => setForm((p) => ({ ...p, description: v }))}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textMuted }]}>CATEGORY</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {CATEGORIES.map((c) => {
                    const active = form.category === c;
                    return (
                      <TouchableOpacity
                        key={c}
                        onPress={() => setForm((p) => ({ ...p, category: c }))}
                        style={[
                          s.optPill,
                          {
                            backgroundColor: active ? colors.text : colors.surface,
                            borderColor: active ? colors.text : colors.cardBorder,
                          },
                        ]}
                      >
                        <Text style={[s.optText, { color: active ? colors.surface : colors.textSecondary }]}>
                          {c}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textMuted }]}>PRIORITY</Text>
                <View style={s.priorityRow}>
                  {PRIORITIES.map((p) => {
                    const cfg = PRIORITY_CFG[p];
                    const sel = form.priority === p;
                    return (
                      <TouchableOpacity
                        key={p}
                        onPress={() => setForm((prev) => ({ ...prev, priority: p }))}
                        style={[
                          s.priorityPill,
                          {
                            backgroundColor: sel ? cfg.color : colors.surface,
                            borderColor: sel ? cfg.color : colors.cardBorder,
                          },
                        ]}
                      >
                        <Text style={[s.priorityText, { color: sel ? '#FFFFFF' : colors.textSecondary }]}>
                          {cfg.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <PrimaryButton
                label="Submit Complaint"
                loading={createMutation.isPending}
                onPress={() => {
                  if (!form.title.trim()) {
                    Alert.alert('Required', 'Please enter a title.');
                    return;
                  }
                  createMutation.mutate();
                }}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 115 },
  headerAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
  },
  headerAddText: { fontSize: 13, fontWeight: '700' },
  statsGrid: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginTop: 18 },
  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  statIconCircle: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  statCount: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  statLabel: { fontSize: 10, fontWeight: '700', textAlign: 'center' },
  filterRow: { paddingHorizontal: 20, gap: 8, paddingVertical: 16 },
  filterPill: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 99, borderWidth: 1 },
  filterText: { fontSize: 12, fontWeight: '700' },
  center: { paddingVertical: 60, alignItems: 'center' },
  card: { marginHorizontal: 20, marginBottom: 12, flexDirection: 'row', overflow: 'hidden' },
  cardBar: { width: 4 },
  cardBody: { flex: 1, padding: 16, gap: 8 },
  ticketHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketCat: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  cardTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  cardDesc: { fontSize: 13, lineHeight: 19 },
  resolutionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 2,
  },
  resolutionText: { fontSize: 12, fontWeight: '600', flex: 1 },
  cardDate: { fontSize: 11, fontWeight: '600' },
  modal: { flex: 1 },
  modalHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  cancel: { fontSize: 15, fontWeight: '600' },
  modalBody: { padding: 20, gap: 18 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, height: 52, fontSize: 15 },
  textarea: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, minHeight: 110 },
  optPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, borderWidth: 1 },
  optText: { fontSize: 12, fontWeight: '700' },
  priorityRow: { flexDirection: 'row', gap: 8 },
  priorityPill: { flex: 1, paddingVertical: 11, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  priorityText: { fontSize: 12, fontWeight: '700' },
});
