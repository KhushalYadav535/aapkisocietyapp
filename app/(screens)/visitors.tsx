import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Modal, TextInput,
  Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { visitorAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

export default function VisitorsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ visitor_name: '', visitor_phone: '', purpose: '', vehicle_number: '' });

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['visitors'],
    queryFn: () => visitorAPI.getAll().then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => visitorAPI.create(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visitors'] });
      setShowAdd(false);
      setForm({ visitor_name: '', visitor_phone: '', purpose: '', vehicle_number: '' });
      Alert.alert('✅ Success', 'Visitor logged successfully.');
    },
    onError: () => Alert.alert('Error', 'Failed to log visitor.'),
  });

  const visitors: any[] = data?.visitors || [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.header}>
          <Text style={styles.headerTitle}>👥 Visitor Log</Text>
          <Text style={styles.headerSub}>{visitors.length} visitor{visitors.length !== 1 ? 's' : ''} recorded</Text>
        </LinearGradient>

        {isLoading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : visitors.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>👥</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No visitors logged yet</Text>
          </View>
        ) : (
          visitors.map((v: any, i: number) => (
            <Animated.View key={v.id} entering={FadeInDown.delay(i * 60).duration(400)}>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <View style={styles.cardRow}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{(v.visitor_name || 'V')[0].toUpperCase()}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>{v.visitor_name}</Text>
                    {v.visitor_phone && <Text style={[styles.cardSub, { color: colors.textSecondary }]}>📞 {v.visitor_phone}</Text>}
                    {v.purpose && <Text style={[styles.cardSub, { color: colors.textSecondary }]}>📋 {v.purpose}</Text>}
                    {v.vehicle_number && <Text style={[styles.cardSub, { color: colors.textSecondary }]}>🚗 {v.vehicle_number}</Text>}
                  </View>
                  <View style={styles.cardMeta}>
                    <Text style={[styles.cardDate, { color: colors.textMuted }]}>
                      {new Date(v.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: v.check_out_time ? '#ecfdf5' : '#eff6ff' }]}>
                      <Text style={[styles.statusText, { color: v.check_out_time ? '#065f46' : '#1d4ed8' }]}>
                        {v.check_out_time ? 'Left' : 'Inside'}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity onPress={() => setShowAdd(true)} activeOpacity={0.85} style={styles.fab}>
        <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.fabGradient}>
          <Text style={styles.fabText}>+ Log Visitor</Text>
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAdd(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={styles.modalHandle} />
            <View style={[styles.modalHeader, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>👥 Log Visitor</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Text style={[styles.modalClose, { color: colors.error }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalContent}>
              {[
                { label: 'Visitor Name *', key: 'visitor_name', placeholder: 'Full name of visitor' },
                { label: 'Phone Number', key: 'visitor_phone', placeholder: '9876543210', keyboard: 'phone-pad' },
                { label: 'Purpose of Visit', key: 'purpose', placeholder: 'Meeting, delivery, etc.' },
                { label: 'Vehicle Number', key: 'vehicle_number', placeholder: 'MH01AB1234 (optional)' },
              ].map((f) => (
                <View key={f.key} style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                  <TextInput
                    style={[styles.fieldInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                    value={(form as any)[f.key]}
                    onChangeText={(v) => setForm(p => ({ ...p, [f.key]: v }))}
                    placeholder={f.placeholder}
                    placeholderTextColor={colors.textMuted}
                    keyboardType={(f.keyboard as any) || 'default'}
                  />
                </View>
              ))}
              <TouchableOpacity
                onPress={() => {
                  if (!form.visitor_name.trim()) { Alert.alert('Required', 'Visitor name is required.'); return; }
                  createMutation.mutate();
                }}
                disabled={createMutation.isPending}
                activeOpacity={0.85}
              >
                <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.submitBtn}>
                  {createMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Log Visitor</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 100 },
  header: { margin: 16, borderRadius: 20, padding: 20 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  loadingWrap: { padding: 40, alignItems: 'center' },
  emptyWrap: { padding: 60, alignItems: 'center', gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  card: {
    marginHorizontal: 16, marginBottom: 10, borderRadius: 16,
    padding: 14, borderWidth: 1,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  cardInfo: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardSub: { fontSize: 12 },
  cardMeta: { alignItems: 'flex-end', gap: 6 },
  cardDate: { fontSize: 11 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  statusText: { fontSize: 10, fontWeight: '700' },
  fab: { position: 'absolute', bottom: 20, alignSelf: 'center' },
  fabGradient: {
    paddingHorizontal: 28, paddingVertical: 16, borderRadius: 99,
    shadowColor: '#8b5cf6', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 14, elevation: 8,
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalContainer: { flex: 1 },
  modalHandle: { width: 36, height: 4, backgroundColor: '#e2e8f0', borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  modalClose: { fontSize: 15, fontWeight: '600' },
  modalContent: { padding: 20, gap: 16 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 13, fontWeight: '600' },
  fieldInput: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15 },
  submitBtn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
