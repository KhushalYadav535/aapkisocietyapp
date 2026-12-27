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
import { visitorAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import {
  PageHeader,
  SurfaceCard,
  StatusPill,
  EmptyState,
  PrimaryButton,
} from '../../components/EditorialUI';
import { Users, Phone, ClipboardList, Car, Plus } from 'lucide-react-native';

export default function VisitorsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    visitor_name: '',
    visitor_phone: '',
    purpose: '',
    vehicle_number: '',
  });

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['visitors'],
    queryFn: () => visitorAPI.getAll().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => visitorAPI.create(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visitors'] });
      setShowAdd(false);
      setForm({ visitor_name: '', visitor_phone: '', purpose: '', vehicle_number: '' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Success', 'Visitor logged successfully.');
    },
    onError: () => Alert.alert('Error', 'Failed to log visitor.'),
  });

  const visitors: any[] = data?.visitors || [];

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
          eyebrow="GATE SECURITY"
          title="Visitor Log"
          subtitle={`${visitors.length} visitor${visitors.length !== 1 ? 's' : ''} recorded`}
        />

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : visitors.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No visitors logged yet"
            subtitle="Pre-approve guests or view walk-in entries at your society gate."
          />
        ) : (
          <View style={styles.list}>
            {visitors.map((v: any, i: number) => {
              const hasLeft = !!v.check_out_time || !!v.check_out || v.status === 'CHECKED_OUT';
              return (
                <Animated.View key={v.id} entering={FadeInDown.delay(i * 45).duration(400)}>
                  <SurfaceCard style={styles.card}>
                    <View style={styles.cardRow}>
                      <View style={[styles.avatarCircle, { backgroundColor: colors.primaryLight }]}>
                        <Text style={[styles.avatarText, { color: colors.primary }]}>
                          {(v.visitor_name || 'V')[0].toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.cardInfo}>
                        <Text style={[styles.cardTitle, { color: colors.text }]}>{v.visitor_name}</Text>
                        {v.visitor_phone ? (
                          <View style={styles.metaRow}>
                            <Phone size={12} color={colors.textMuted} />
                            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                              {v.visitor_phone}
                            </Text>
                          </View>
                        ) : null}
                        {v.purpose ? (
                          <View style={styles.metaRow}>
                            <ClipboardList size={12} color={colors.textMuted} />
                            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                              {v.purpose}
                            </Text>
                          </View>
                        ) : null}
                        {v.vehicle_number ? (
                          <View style={styles.metaRow}>
                            <Car size={12} color={colors.textMuted} />
                            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                              {v.vehicle_number}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <View style={styles.cardMeta}>
                        <Text style={[styles.cardDate, { color: colors.textMuted }]}>
                          {new Date(v.created_at).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </Text>
                        <StatusPill
                          label={hasLeft ? 'Left' : 'Inside'}
                          color={hasLeft ? colors.success : colors.info}
                          bg={hasLeft ? colors.successBg : colors.infoBg}
                          dot
                        />
                      </View>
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
        <Text style={[styles.fabText, { color: colors.surface }]}>Log Visitor</Text>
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
              <Text style={[styles.modalTitle, { color: colors.text }]}>Log Visitor</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalContent}>
              {[
                { label: 'VISITOR NAME *', key: 'visitor_name', placeholder: 'Full name of visitor' },
                { label: 'PHONE NUMBER', key: 'visitor_phone', placeholder: '9876543210', keyboard: 'phone-pad' },
                { label: 'PURPOSE OF VISIT', key: 'purpose', placeholder: 'Meeting, delivery, etc.' },
                { label: 'VEHICLE NUMBER', key: 'vehicle_number', placeholder: 'MH01AB1234 (optional)' },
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
                    keyboardType={(f.keyboard as any) || 'default'}
                  />
                </View>
              ))}
              <PrimaryButton
                label="Log Visitor"
                loading={createMutation.isPending}
                onPress={() => {
                  if (!form.visitor_name.trim()) {
                    Alert.alert('Required', 'Visitor name is required.');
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
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 17, fontWeight: '800' },
  cardInfo: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardSub: { fontSize: 12, fontWeight: '500' },
  cardMeta: { alignItems: 'flex-end', gap: 6 },
  cardDate: { fontSize: 11, fontWeight: '600' },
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
});
