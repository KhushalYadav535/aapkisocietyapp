import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Modal, TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { vehicleAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

const VEHICLE_TYPES = ['CAR', 'BIKE', 'SCOOTER', 'CYCLE', 'OTHER'];

export default function VehiclesScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ vehicle_number: '', vehicle_type: 'CAR', make: '', model: '', color: '' });

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['vehicles'],
    queryFn: () => vehicleAPI.getAll().then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => vehicleAPI.create(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vehicles'] });
      setShowAdd(false);
      setForm({ vehicle_number: '', vehicle_type: 'CAR', make: '', model: '', color: '' });
      Alert.alert('✅ Success', 'Vehicle registered successfully.');
    },
    onError: () => Alert.alert('Error', 'Failed to register vehicle.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => vehicleAPI.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vehicles'] }),
    onError: () => Alert.alert('Error', 'Failed to remove vehicle.'),
  });

  const vehicles: any[] = data?.vehicles || [];

  const VEHICLE_EMOJI: Record<string, string> = { CAR: '🚗', BIKE: '🏍️', SCOOTER: '🛵', CYCLE: '🚲', OTHER: '🚐' };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.header}>
          <Text style={styles.headerTitle}>🚗 Vehicles & Parking</Text>
          <Text style={styles.headerSub}>{vehicles.length} registered vehicle{vehicles.length !== 1 ? 's' : ''}</Text>
        </LinearGradient>

        {isLoading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : vehicles.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>🚗</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No vehicles registered</Text>
          </View>
        ) : (
          vehicles.map((v: any, i: number) => (
            <Animated.View key={v.id} entering={FadeInDown.delay(i * 60).duration(400)}>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <View style={styles.cardRow}>
                  <View style={[styles.vehicleIcon, { backgroundColor: '#eef2ff' }]}>
                    <Text style={styles.vehicleEmoji}>{VEHICLE_EMOJI[v.vehicle_type] || '🚗'}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={[styles.vehicleNumber, { color: colors.text }]}>{v.vehicle_number}</Text>
                    <Text style={[styles.vehicleDetails, { color: colors.textSecondary }]}>
                      {[v.make, v.model, v.color].filter(Boolean).join(' · ')}
                    </Text>
                    <View style={[styles.typeBadge, { backgroundColor: '#eef2ff' }]}>
                      <Text style={[styles.typeText, { color: '#4338ca' }]}>{v.vehicle_type}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => Alert.alert('Remove Vehicle', `Remove ${v.vehicle_number}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Remove', style: 'destructive', onPress: () => deleteMutation.mutate(v.id) },
                    ])}
                    style={styles.deleteBtn}
                  >
                    <Text style={styles.deleteEmoji}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity onPress={() => setShowAdd(true)} activeOpacity={0.85} style={styles.fab}>
        <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.fabGradient}>
          <Text style={styles.fabText}>+ Add Vehicle</Text>
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAdd(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={styles.modalHandle} />
            <View style={[styles.modalHeader, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>🚗 Add Vehicle</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Text style={[styles.modalClose, { color: colors.error }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Vehicle Number *</Text>
                <TextInput
                  style={[styles.fieldInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                  value={form.vehicle_number}
                  onChangeText={(v) => setForm(p => ({ ...p, vehicle_number: v.toUpperCase() }))}
                  placeholder="MH01AB1234"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="characters"
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Vehicle Type</Text>
                <View style={styles.typeRow}>
                  {VEHICLE_TYPES.map((t) => (
                    <TouchableOpacity
                      key={t}
                      onPress={() => setForm(p => ({ ...p, vehicle_type: t }))}
                      style={[styles.typePill, {
                        backgroundColor: form.vehicle_type === t ? colors.primary : colors.card,
                        borderColor: form.vehicle_type === t ? colors.primary : colors.cardBorder,
                      }]}
                    >
                      <Text style={styles.typePillEmoji}>{VEHICLE_EMOJI[t]}</Text>
                      <Text style={[styles.typePillText, { color: form.vehicle_type === t ? '#fff' : colors.textSecondary }]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              {[
                { label: 'Make / Brand', key: 'make', placeholder: 'e.g. Maruti, Honda' },
                { label: 'Model', key: 'model', placeholder: 'e.g. Swift, City' },
                { label: 'Color', key: 'color', placeholder: 'e.g. White, Red' },
              ].map((f) => (
                <View key={f.key} style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                  <TextInput
                    style={[styles.fieldInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                    value={(form as any)[f.key]}
                    onChangeText={(v) => setForm(p => ({ ...p, [f.key]: v }))}
                    placeholder={f.placeholder}
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              ))}
              <TouchableOpacity
                onPress={() => {
                  if (!form.vehicle_number.trim()) { Alert.alert('Required', 'Please enter vehicle number.'); return; }
                  createMutation.mutate();
                }}
                disabled={createMutation.isPending}
                activeOpacity={0.85}
              >
                <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.submitBtn}>
                  {createMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Register Vehicle</Text>}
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
  card: { marginHorizontal: 16, marginBottom: 10, borderRadius: 16, padding: 16, borderWidth: 1 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vehicleIcon: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  vehicleEmoji: { fontSize: 26 },
  cardInfo: { flex: 1, gap: 4 },
  vehicleNumber: { fontSize: 17, fontWeight: '800', letterSpacing: 1 },
  vehicleDetails: { fontSize: 13 },
  typeBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  typeText: { fontSize: 11, fontWeight: '700' },
  deleteBtn: { padding: 8 },
  deleteEmoji: { fontSize: 20 },
  fab: { position: 'absolute', bottom: 20, alignSelf: 'center' },
  fabGradient: { paddingHorizontal: 28, paddingVertical: 16, borderRadius: 99 },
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
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, borderWidth: 1 },
  typePillEmoji: { fontSize: 14 },
  typePillText: { fontSize: 12, fontWeight: '600' },
  submitBtn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
