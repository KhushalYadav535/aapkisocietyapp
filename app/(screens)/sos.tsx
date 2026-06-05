import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Modal, TextInput,
  Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { sosAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

export default function SOSScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [showTrigger, setShowTrigger] = useState(false);
  const [message, setMessage] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['sos'],
    queryFn: () => sosAPI.getAll().then(r => r.data),
  });

  const triggerMutation = useMutation({
    mutationFn: () => sosAPI.trigger({ message: message || 'Emergency! Need help immediately.' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sos'] });
      setShowTrigger(false);
      setMessage('');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert('🆘 SOS Triggered!', 'Your emergency alert has been sent to society admins and security.');
    },
    onError: () => Alert.alert('Error', 'Failed to trigger SOS alert.'),
  });

  const alerts: any[] = data?.sos_alerts || data?.alerts || [];

  const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
    ACTIVE: { bg: '#fef2f2', text: '#b91c1c' },
    RESPONDED: { bg: '#fffbeb', text: '#b45309' },
    RESOLVED: { bg: '#ecfdf5', text: '#065f46' },
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={'#ef4444'} />}
        contentContainerStyle={styles.scroll}
      >
        {/* Emergency Button */}
        <Animated.View entering={FadeInDown.delay(0).duration(500)}>
          <View style={styles.sosSection}>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                setShowTrigger(true);
              }}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#ef4444', '#b91c1c']}
                style={styles.sosButton}
              >
                <View style={styles.sosBorder1}>
                  <View style={styles.sosBorder2}>
                    <Text style={styles.sosEmoji}>🆘</Text>
                    <Text style={styles.sosLabel}>EMERGENCY</Text>
                    <Text style={styles.sosSub}>Tap to trigger SOS alert</Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
            <Text style={[styles.sosWarning, { color: colors.error }]}>
              ⚠️ Only use in genuine emergencies
            </Text>
          </View>
        </Animated.View>

        {/* Alert History */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent SOS Alerts</Text>

        {isLoading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" color={'#ef4444'} /></View>
        ) : alerts.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>✅</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No active SOS alerts</Text>
          </View>
        ) : (
          alerts.map((alert: any, i: number) => {
            const cfg = STATUS_CONFIG[alert.status] || STATUS_CONFIG.ACTIVE;
            return (
              <Animated.View key={alert.id} entering={FadeInDown.delay(i * 60).duration(400)}>
                <View style={[styles.alertCard, { backgroundColor: colors.card, borderColor: alert.status === 'ACTIVE' ? '#fecaca' : colors.cardBorder, borderWidth: alert.status === 'ACTIVE' ? 2 : 1 }]}>
                  <View style={styles.alertRow}>
                    <Text style={styles.alertEmoji}>{alert.status === 'ACTIVE' ? '🔴' : alert.status === 'RESOLVED' ? '✅' : '🟡'}</Text>
                    <View style={styles.alertInfo}>
                      <Text style={[styles.alertMsg, { color: colors.text }]}>{alert.message || 'Emergency Alert'}</Text>
                      <Text style={[styles.alertTime, { color: colors.textMuted }]}>
                        {new Date(alert.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' } as any)}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                      <Text style={[styles.statusText, { color: cfg.text }]}>{alert.status}</Text>
                    </View>
                  </View>
                </View>
              </Animated.View>
            );
          })
        )}
      </ScrollView>

      {/* SOS Confirmation Modal */}
      <Modal visible={showTrigger} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowTrigger(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={styles.modalHandle} />
            <View style={[styles.modalHeader, { borderBottomColor: '#fecaca', borderBottomWidth: 2, backgroundColor: '#fef2f2' }]}>
              <Text style={[styles.modalTitle, { color: '#b91c1c' }]}>🆘 Trigger SOS Alert</Text>
              <TouchableOpacity onPress={() => setShowTrigger(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={[styles.warningBox, { backgroundColor: '#fef2f2', borderColor: '#fecaca' }]}>
                <Text style={styles.warningTitle}>⚠️ This will alert all admins and security immediately!</Text>
                <Text style={styles.warningText}>Use only in genuine emergencies. Misuse may have consequences.</Text>
              </View>
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Emergency Message (optional)</Text>
                <TextInput
                  style={[styles.fieldInput, { backgroundColor: colors.inputBg, borderColor: '#fecaca', color: colors.text }]}
                  value={message}
                  onChangeText={setMessage}
                  placeholder="Describe the emergency..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
              <TouchableOpacity
                onPress={() => triggerMutation.mutate()}
                disabled={triggerMutation.isPending}
                activeOpacity={0.85}
              >
                <LinearGradient colors={['#ef4444', '#b91c1c']} style={styles.sosSubmitBtn}>
                  {triggerMutation.isPending ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.sosSubmitText}>🆘 SEND SOS ALERT</Text>
                  )}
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
  scroll: { paddingBottom: 32 },
  sosSection: { alignItems: 'center', padding: 32, gap: 16 },
  sosButton: {
    width: 200, height: 200, borderRadius: 100,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#ef4444', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5, shadowRadius: 24, elevation: 12,
  },
  sosBorder1: {
    width: 170, height: 170, borderRadius: 85,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  sosBorder2: {
    width: 140, height: 140, borderRadius: 70,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  sosEmoji: { fontSize: 40 },
  sosLabel: { color: '#fff', fontSize: 18, fontWeight: '900', letterSpacing: 2 },
  sosSub: { color: 'rgba(255,255,255,0.8)', fontSize: 11, textAlign: 'center' },
  sosWarning: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', paddingHorizontal: 16, marginBottom: 10 },
  loadingWrap: { padding: 40, alignItems: 'center' },
  emptyWrap: { padding: 40, alignItems: 'center', gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  alertCard: { marginHorizontal: 16, marginBottom: 10, borderRadius: 16, padding: 14 },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  alertEmoji: { fontSize: 20 },
  alertInfo: { flex: 1 },
  alertMsg: { fontSize: 14, fontWeight: '600' },
  alertTime: { fontSize: 11, marginTop: 3 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '700' },
  modalContainer: { flex: 1 },
  modalHandle: { width: 36, height: 4, backgroundColor: '#fecaca', borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
  },
  modalTitle: { fontSize: 17, fontWeight: '800' },
  modalClose: { fontSize: 15, fontWeight: '600' },
  modalContent: { padding: 20, gap: 16 },
  warningBox: { padding: 16, borderRadius: 14, borderWidth: 1.5, gap: 6 },
  warningTitle: { fontSize: 14, fontWeight: '700', color: '#b91c1c' },
  warningText: { fontSize: 13, color: '#7f1d1d', lineHeight: 20 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 13, fontWeight: '600' },
  fieldInput: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15, minHeight: 80 },
  sosSubmitBtn: {
    paddingVertical: 20, borderRadius: 16, alignItems: 'center',
    shadowColor: '#ef4444', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5, shadowRadius: 16, elevation: 10,
  },
  sosSubmitText: { color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: 1 },
});
