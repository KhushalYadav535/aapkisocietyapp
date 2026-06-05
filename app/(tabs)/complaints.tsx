import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Modal, TextInput,
  Alert, KeyboardAvoidingView, Platform, StatusBar,
} from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { complaintAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import { AlertCircle } from 'lucide-react-native';

const CATEGORIES = ['GENERAL','PLUMBING','ELECTRICAL','SECURITY','HOUSEKEEPING','LIFT','PARKING','OTHER'];
const PRIORITIES = ['LOW','MEDIUM','HIGH','URGENT'];

const PRIORITY_CFG: Record<string, { color: string; bg: string; label: string }> = {
  LOW:    { color: '#3B82F6', bg: '#EFF6FF', label: 'Low'    },
  MEDIUM: { color: '#F59E0B', bg: '#FFFBEB', label: 'Medium' },
  HIGH:   { color: '#F97316', bg: '#FFF7ED', label: 'High'   },
  URGENT: { color: '#EF4444', bg: '#FEF2F2', label: 'Urgent' },
};

const STATUS_CFG: Record<string, { grad: [string,string]; bg: string; text: string; label: string }> = {
  OPEN:        { grad: ['#F59E0B','#D97706'], bg: '#FFFBEB', text: '#B45309', label: 'Open'        },
  IN_PROGRESS: { grad: ['#3B82F6','#2563EB'], bg: '#EFF6FF', text: '#1D4ED8', label: 'In Progress' },
  RESOLVED:    { grad: ['#10B981','#059669'], bg: '#ECFDF5', text: '#065F46', label: 'Resolved'    },
  CLOSED:      { grad: ['#64748B','#475569'], bg: '#F8FAFC', text: '#475569', label: 'Closed'      },
};

const STAT_ROW = [
  { key: 'OPEN',        label: 'Open',        icon: '●' },
  { key: 'IN_PROGRESS', label: 'In Progress', icon: '◑' },
  { key: 'RESOLVED',    label: 'Resolved',    icon: '✓' },
  { key: 'CLOSED',      label: 'Closed',      icon: '×' },
] as const;

export default function ComplaintsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'GENERAL', priority: 'MEDIUM' });

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => complaintAPI.getAll().then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => complaintAPI.create(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['complaints'] });
      setShowAdd(false);
      setForm({ title: '', description: '', category: 'GENERAL', priority: 'MEDIUM' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('✅ Submitted', 'Your complaint has been raised.');
    },
    onError: () => Alert.alert('Error', 'Failed to submit. Try again.'),
  });

  const complaints: any[] = data?.complaints || [];
  const filtered = statusFilter === 'ALL' ? complaints : complaints.filter((c: any) => c.status === statusFilter);
  const counts: Record<string, number> = {};
  for (const key of ['OPEN','IN_PROGRESS','RESOLVED','CLOSED']) {
    counts[key] = complaints.filter((c: any) => c.status === key).length;
  }

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={s.scroll}
      >
        {/* Hero */}
        <Animated.View entering={FadeInDown.delay(0).duration(500)}>
          <LinearGradient colors={['#7F1D1D','#EF4444','#F97316']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
            <View style={s.heroBlob1} />
            <View style={s.heroBlob2} />
            <View style={s.heroContent}>
              <View style={s.heroIconBox}>
                <AlertCircle size={24} color="#FFF" strokeWidth={2} />
              </View>
              <View>
                <Text style={s.heroTitle}>Complaints & Issues</Text>
                <Text style={s.heroSub}>{counts['OPEN'] || 0} open · {counts['IN_PROGRESS'] || 0} in progress</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Stats Grid */}
        <Animated.View entering={FadeInDown.delay(80).duration(500)}>
          <View style={s.statsGrid}>
            {STAT_ROW.map((st) => {
              const cfg = STATUS_CFG[st.key];
              const active = statusFilter === st.key;
              return (
                <TouchableOpacity key={st.key} onPress={() => setStatusFilter(active ? 'ALL' : st.key)} activeOpacity={0.8}
                  style={[s.statCard, { backgroundColor: colors.card, borderColor: active ? cfg.grad[0] : colors.cardBorder, borderWidth: active ? 2 : 1 }]}>
                  {active && <LinearGradient colors={cfg.grad} style={s.statActiveBg} />}
                  <Text style={[s.statIcon, { color: active ? '#fff' : cfg.grad[0] }]}>{st.icon}</Text>
                  <Text style={[s.statCount, { color: active ? '#fff' : colors.text }]}>{counts[st.key] || 0}</Text>
                  <Text style={[s.statLabel, { color: active ? 'rgba(255,255,255,0.8)' : colors.textMuted }]}>{st.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>

        {/* Filter Tabs */}
        <Animated.View entering={FadeInDown.delay(130).duration(500)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
            {['ALL','OPEN','IN_PROGRESS','RESOLVED','CLOSED'].map((f) => (
              <TouchableOpacity key={f} onPress={() => setStatusFilter(f)}
                style={[s.filterPill, { backgroundColor: statusFilter === f ? colors.primary : colors.card, borderColor: statusFilter === f ? colors.primary : colors.cardBorder }]}>
                <Text style={[s.filterText, { color: statusFilter === f ? '#fff' : colors.textSecondary }]}>
                  {f === 'ALL' ? 'All' : f.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* List */}
        {isLoading ? (
          <View style={s.center}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : filtered.length === 0 ? (
          <View style={s.center}>
            <Text style={s.emptyIcon}>!</Text>
            <Text style={[s.emptyText, { color: colors.textMuted }]}>No complaints found</Text>
            <Text style={[s.emptySub, { color: colors.textMuted }]}>Tap the button below to raise an issue</Text>
          </View>
        ) : (
          filtered.map((c: any, i: number) => {
            const scfg = STATUS_CFG[c.status] || STATUS_CFG.OPEN;
            const pcfg = PRIORITY_CFG[c.priority] || PRIORITY_CFG.MEDIUM;
            return (
              <Animated.View key={c.id} entering={FadeInDown.delay(i * 50).duration(400)}>
                <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                  <LinearGradient colors={scfg.grad} style={s.cardBar} />
                  <View style={s.cardBody}>
                    <View style={s.cardTitleRow}>
                      <Text style={[s.cardTitle, { color: colors.text }]} numberOfLines={1} style={{ flex: 1, fontSize: 15, fontWeight: '700', color: colors.text }}>{c.title}</Text>
                    </View>
                    <View style={s.chipRow}>
                      <View style={[s.chip, { backgroundColor: scfg.bg }]}>
                        <Text style={[s.chipText, { color: scfg.text }]}>{scfg.label}</Text>
                      </View>
                      <View style={[s.chip, { backgroundColor: pcfg.bg }]}>
                        <Text style={[s.chipText, { color: pcfg.color }]}>{pcfg.label}</Text>
                      </View>
                      <View style={[s.chip, { backgroundColor: colors.surfaceSecondary }]}>
                        <Text style={[s.chipText, { color: colors.textSecondary }]}>{c.category}</Text>
                      </View>
                    </View>
                    {c.description && (
                      <Text style={[s.cardDesc, { color: colors.textSecondary }]} numberOfLines={2}>{c.description}</Text>
                    )}
                    {c.resolution_notes && (
                      <View style={s.resolutionBox}>
                        <Text style={s.resolutionText}>✓ {c.resolution_notes}</Text>
                      </View>
                    )}
                    <Text style={[s.cardDate, { color: colors.textMuted }]}>
                      {new Date(c.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                </View>
              </Animated.View>
            );
          })
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity onPress={() => setShowAdd(true)} activeOpacity={0.85} style={s.fab}>
        <LinearGradient colors={['#5B4FE9','#8B5CF6']} style={s.fabGrad}>
          <Text style={s.fabIcon}>+</Text>
          <Text style={s.fabText}>Raise Issue</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Create Modal */}
      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAdd(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[s.modal, { backgroundColor: colors.background }]}>
            <View style={s.modalHandle} />
            <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>Raise an Issue</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Text style={[s.cancel, { color: colors.error }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.modalBody}>
              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Issue Title *</Text>
                <TextInput style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                  placeholder="Brief description of the issue" placeholderTextColor={colors.textMuted}
                  value={form.title} onChangeText={v => setForm(p => ({ ...p, title: v }))} />
              </View>
              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Description</Text>
                <TextInput style={[s.textarea, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                  placeholder="Provide more details..." placeholderTextColor={colors.textMuted}
                  value={form.description} onChangeText={v => setForm(p => ({ ...p, description: v }))}
                  multiline numberOfLines={4} textAlignVertical="top" />
              </View>
              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {CATEGORIES.map(c => (
                    <TouchableOpacity key={c} onPress={() => setForm(p => ({ ...p, category: c }))}
                      style={[s.optPill, { backgroundColor: form.category === c ? colors.primary : colors.card, borderColor: form.category === c ? colors.primary : colors.cardBorder }]}>
                      <Text style={[s.optText, { color: form.category === c ? '#fff' : colors.textSecondary }]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Priority</Text>
                <View style={s.priorityRow}>
                  {PRIORITIES.map(p => {
                    const cfg = PRIORITY_CFG[p];
                    const sel = form.priority === p;
                    return (
                      <TouchableOpacity key={p} onPress={() => setForm(prev => ({ ...prev, priority: p }))}
                        style={[s.priorityPill, { flex: 1, backgroundColor: sel ? cfg.color : colors.card, borderColor: sel ? cfg.color : colors.cardBorder }]}>
                        <Text style={[s.priorityText, { color: sel ? '#fff' : colors.textSecondary }]}>{cfg.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
              <TouchableOpacity
                onPress={() => { if (!form.title.trim()) { Alert.alert('Required', 'Please enter a title.'); return; } createMutation.mutate(); }}
                disabled={createMutation.isPending} activeOpacity={0.85}
              >
                <LinearGradient colors={['#5B4FE9','#8B5CF6']} style={s.submitBtn}>
                  {createMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={s.submitText}>Submit Complaint</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },
  hero: { 
    paddingTop: 60, // status bar
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden' 
  },
  heroBlob1: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.08)', top: -80, right: -40 },
  heroBlob2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -40, left: -20 },
  heroContent: { flexDirection: 'row', alignItems: 'center', gap: 16, zIndex: 1 },
  heroIconBox: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  statsGrid: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 12 },
  statCard: {
    flex: 1, borderRadius: 18, padding: 12, alignItems: 'center', gap: 2, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  statActiveBg: { ...StyleSheet.absoluteFillObject, borderRadius: 18 },
  statIcon: { fontSize: 16, fontWeight: '900' },
  statCount: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 9, fontWeight: '600', textAlign: 'center' },
  filterRow: { paddingHorizontal: 16, gap: 8, paddingVertical: 12 },
  filterPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, borderWidth: 1 },
  filterText: { fontSize: 12, fontWeight: '600' },
  center: { paddingVertical: 60, alignItems: 'center', gap: 8 },
  emptyIcon: { fontSize: 44, color: '#94A3B8', fontWeight: '900' },
  emptyText: { fontSize: 15, fontWeight: '700' },
  emptySub: { fontSize: 13, textAlign: 'center' },
  card: {
    marginHorizontal: 16, marginBottom: 10, borderRadius: 20, borderWidth: 1, flexDirection: 'row', overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2,
  },
  cardBar: { width: 5 },
  cardBody: { flex: 1, padding: 14, gap: 7 },
  cardTitleRow: { flexDirection: 'row' },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '700' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  chipText: { fontSize: 10, fontWeight: '700' },
  cardDesc: { fontSize: 13, lineHeight: 20 },
  resolutionBox: { backgroundColor: '#ECFDF5', padding: 8, borderRadius: 10 },
  resolutionText: { fontSize: 12, color: '#065F46', lineHeight: 18 },
  cardDate: { fontSize: 11 },
  fab: { position: 'absolute', bottom: 90, alignSelf: 'center' },
  fabGrad: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 26, paddingVertical: 15, borderRadius: 99,
    shadowColor: '#5B4FE9', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8,
  },
  fabIcon: { fontSize: 20, color: '#fff', fontWeight: '800' },
  fabText: { fontSize: 15, color: '#fff', fontWeight: '700' },
  modal: { flex: 1 },
  modalHandle: { width: 36, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  cancel: { fontSize: 15, fontWeight: '600' },
  modalBody: { padding: 20, gap: 16 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 13, fontWeight: '600' },
  input: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15 },
  textarea: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15, minHeight: 100 },
  optPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, borderWidth: 1 },
  optText: { fontSize: 12, fontWeight: '600' },
  priorityRow: { flexDirection: 'row', gap: 8 },
  priorityPill: { padding: 10, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  priorityText: { fontSize: 11, fontWeight: '700' },
  submitBtn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#5B4FE9', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
