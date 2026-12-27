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
import { vehicleAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import {
  PageHeader,
  SurfaceCard,
  StatusPill,
  EmptyState,
  PrimaryButton,
} from '../../components/EditorialUI';
import { Car, Bike, Trash2, Plus } from 'lucide-react-native';

const VEHICLE_TYPES = ['CAR', 'BIKE', 'SCOOTER', 'CYCLE', 'OTHER'];

export default function VehiclesScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    vehicle_number: '',
    vehicle_type: 'CAR',
    make: '',
    model: '',
    color: '',
  });

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['vehicles'],
    queryFn: () => vehicleAPI.getAll().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => vehicleAPI.create(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vehicles'] });
      setShowAdd(false);
      setForm({ vehicle_number: '', vehicle_type: 'CAR', make: '', model: '', color: '' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Success', 'Vehicle registered successfully.');
    },
    onError: () => Alert.alert('Error', 'Failed to register vehicle.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => vehicleAPI.delete(id),
    onSuccess: () => {
      Haptics.selectionAsync();
      qc.invalidateQueries({ queryKey: ['vehicles'] });
    },
    onError: () => Alert.alert('Error', 'Failed to remove vehicle.'),
  });

  const vehicles: any[] = data?.vehicles || [];

  const getIcon = (type: string) => (type === 'CAR' || type === 'OTHER' ? Car : Bike);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />
        }
        contentContainerStyle={styles.scroll}
      >
        <PageHeader
          showBack
          eyebrow="PARKING & PASSES"
          title="Vehicles & Parking"
          subtitle={`${vehicles.length} registered vehicle${vehicles.length !== 1 ? 's' : ''}`}
        />

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : vehicles.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No vehicles registered"
            subtitle="Register your cars or two-wheelers for seamless gate RFID & parking."
          />
        ) : (
          <View style={styles.list}>
            {vehicles.map((v: any, i: number) => {
              const Icon = getIcon(v.vehicle_type);
              return (
                <Animated.View key={v.id} entering={FadeInDown.delay(i * 45).duration(400)}>
                  <SurfaceCard style={styles.card}>
                    <View style={styles.cardRow}>
                      <View style={[styles.vehicleIcon, { backgroundColor: colors.primaryLight }]}>
                        <Icon size={22} color={colors.primary} strokeWidth={2.1} />
                      </View>
                      <View style={styles.cardInfo}>
                        <Text style={[styles.vehicleNumber, { color: colors.text }]}>
                          {v.vehicle_number}
                        </Text>
                        <Text style={[styles.vehicleDetails, { color: colors.textSecondary }]}>
                          {[v.make, v.model, v.color].filter(Boolean).join(' · ') || 'Registered Vehicle'}
                        </Text>
                        <StatusPill
                          label={v.vehicle_type}
                          color={colors.primary}
                          bg={colors.primaryLight}
                        />
                      </View>
                      <TouchableOpacity
                        onPress={() =>
                          Alert.alert('Remove Vehicle', `Remove ${v.vehicle_number}?`, [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Remove',
                              style: 'destructive',
                              onPress: () => deleteMutation.mutate(v.id),
                            },
                          ])
                        }
                        style={[styles.deleteBtn, { backgroundColor: colors.errorBg }]}
                      >
                        <Trash2 size={17} color={colors.error} strokeWidth={2.2} />
                      </TouchableOpacity>
                    </View>
                  </SurfaceCard>
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setShowAdd(true);
        }}
        activeOpacity={0.86}
        style={[styles.fab, { backgroundColor: colors.text }]}
      >
        <Plus size={18} color={colors.surface} strokeWidth={2.5} />
        <Text style={[styles.fabText, { color: colors.surface }]}>Add Vehicle</Text>
      </TouchableOpacity>

      <Modal
        visible={showAdd}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAdd(false)}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.cardBorder }]} />
            <View style={[styles.modalHeader, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Register Vehicle</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>VEHICLE NUMBER *</Text>
                <TextInput
                  style={[
                    styles.fieldInput,
                    { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.text },
                  ]}
                  value={form.vehicle_number}
                  onChangeText={(v) => setForm((p) => ({ ...p, vehicle_number: v.toUpperCase() }))}
                  placeholder="MH01AB1234"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="characters"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>VEHICLE TYPE</Text>
                <View style={styles.typeRow}>
                  {VEHICLE_TYPES.map((t) => {
                    const active = form.vehicle_type === t;
                    const TIcon = getIcon(t);
                    return (
                      <TouchableOpacity
                        key={t}
                        onPress={() => setForm((p) => ({ ...p, vehicle_type: t }))}
                        style={[
                          styles.typePill,
                          {
                            backgroundColor: active ? colors.text : colors.surface,
                            borderColor: active ? colors.text : colors.cardBorder,
                          },
                        ]}
                      >
                        <TIcon size={14} color={active ? colors.surface : colors.textSecondary} />
                        <Text style={[styles.typePillText, { color: active ? colors.surface : colors.textSecondary }]}>
                          {t}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {[
                { label: 'MAKE / BRAND', key: 'make', placeholder: 'e.g. Maruti, Honda' },
                { label: 'MODEL', key: 'model', placeholder: 'e.g. Swift, City' },
                { label: 'COLOR', key: 'color', placeholder: 'e.g. White, Silver' },
              ].map((f) => (
                <View key={f.key} style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>{f.label}</Text>
                  <TextInput
                    style={[
                      styles.fieldInput,
                      { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.text },
                    ]}
                    value={(form as any)[f.key]}
                    onChangeText={(v) => setForm((p) => ({ ...p, [f.key]: v }))}
                    placeholder={f.placeholder}
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              ))}

              <PrimaryButton
                label="Register Vehicle"
                loading={createMutation.isPending}
                onPress={() => {
                  if (!form.vehicle_number.trim()) {
                    Alert.alert('Required', 'Please enter vehicle number.');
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

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 100 },
  list: { paddingTop: 18 },
  loadingWrap: { padding: 60, alignItems: 'center' },
  card: { marginHorizontal: 20, marginBottom: 12, padding: 16 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  vehicleIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 5 },
  vehicleNumber: { fontSize: 17, fontWeight: '800', letterSpacing: 0.8 },
  vehicleDetails: { fontSize: 13, fontWeight: '500' },
  deleteBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  fab: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 99,
    shadowColor: '#0B0F19',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  fabText: { fontSize: 14, fontWeight: '700' },
  modalContainer: { flex: 1 },
  modalHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  modalClose: { fontSize: 15, fontWeight: '600' },
  modalContent: { padding: 20, gap: 18 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  fieldInput: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, height: 52, fontSize: 15 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, borderWidth: 1 },
  typePillText: { fontSize: 12, fontWeight: '700' },
});
