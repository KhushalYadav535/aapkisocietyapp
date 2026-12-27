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
import { sosAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import {
  PageHeader,
  SurfaceCard,
  StatusPill,
  EmptyState,
  PrimaryButton,
  SectionHeader,
} from '../../components/EditorialUI';
import { ShieldAlert, AlertTriangle, CheckCircle2, Clock } from 'lucide-react-native';

export default function SOSScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [showTrigger, setShowTrigger] = useState(false);
  const [message, setMessage] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['sos'],
    queryFn: () => sosAPI.getAll().then((r) => r.data),
  });

  const triggerMutation = useMutation({
    mutationFn: () => sosAPI.trigger({ message: message || 'Emergency! Need help immediately.' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sos'] });
      setShowTrigger(false);
      setMessage('');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert('SOS Triggered', 'Your emergency alert has been dispatched to society admins and security.');
    },
    onError: () => Alert.alert('Error', 'Failed to trigger SOS alert.'),
  });

  const alerts: any[] = data?.sos_alerts || data?.alerts || [];

  const STATUS_CONFIG: Record<string, { bg: string; color: string; icon: any }> = {
    ACTIVE: { bg: '#FFF1F2', color: '#E11D48', icon: ShieldAlert },
    RESPONDED: { bg: '#FFFBEB', color: '#D97706', icon: Clock },
    RESOLVED: { bg: '#ECFDF5', color: '#059669', icon: CheckCircle2 },
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.error} />
        }
        contentContainerStyle={styles.scroll}
      >
        <PageHeader
          showBack
          eyebrow="RAPID RESPONSE"
          title="Emergency SOS"
          subtitle="Instant alert to security gate & society committee"
        />

        {/* Emergency Button */}
        <Animated.View entering={FadeInDown.delay(40).duration(450)} style={styles.sosSection}>
          <SurfaceCard style={styles.sosCard}>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                setShowTrigger(true);
              }}
              activeOpacity={0.86}
              style={styles.sosOuterRing}
            >
              <View style={styles.sosInnerRing}>
                <View style={styles.sosCore}>
                  <ShieldAlert size={36} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.sosLabel}>SOS</Text>
                  <Text style={styles.sosSub}>Tap to Alert</Text>
                </View>
              </View>
            </TouchableOpacity>
            <View style={[styles.warningPill, { backgroundColor: colors.errorBg }]}>
              <AlertTriangle size={14} color={colors.error} strokeWidth={2.2} />
              <Text style={[styles.sosWarning, { color: colors.error }]}>
                Only use in genuine emergencies
              </Text>
            </View>
          </SurfaceCard>
        </Animated.View>

        <SectionHeader title="RECENT SOS ALERTS" />

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.error} />
          </View>
        ) : alerts.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="All clear — no active alerts"
            subtitle="Emergency alerts triggered from your flat will be tracked here."
          />
        ) : (
          alerts.map((alert: any, i: number) => {
            const cfg = STATUS_CONFIG[alert.status] || STATUS_CONFIG.ACTIVE;
            const Icon = cfg.icon;
            return (
              <Animated.View key={alert.id} entering={FadeInDown.delay(i * 45).duration(400)}>
                <SurfaceCard
                  style={[
                    styles.alertCard,
                    alert.status === 'ACTIVE' ? { borderColor: colors.error + '50' } : undefined,
                  ]}
                >
                  <View style={styles.alertRow}>
                    <View style={[styles.alertIcon, { backgroundColor: cfg.bg }]}>
                      <Icon size={18} color={cfg.color} strokeWidth={2.2} />
                    </View>
                    <View style={styles.alertInfo}>
                      <Text style={[styles.alertMsg, { color: colors.text }]}>
                        {alert.message || 'Emergency Alert'}
                      </Text>
                      <Text style={[styles.alertTime, { color: colors.textMuted }]}>
                        {new Date(alert.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        } as any)}
                      </Text>
                    </View>
                    <StatusPill label={alert.status} color={cfg.color} bg={cfg.bg} dot />
                  </View>
                </SurfaceCard>
              </Animated.View>
            );
          })
        )}
      </ScrollView>

      {/* SOS Confirmation Modal */}
      <Modal
        visible={showTrigger}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowTrigger(false)}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.cardBorder }]} />
            <View style={[styles.modalHeader, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[styles.modalTitle, { color: colors.error }]}>Confirm SOS Alert</Text>
              <TouchableOpacity onPress={() => setShowTrigger(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={[styles.warningBox, { backgroundColor: colors.errorBg, borderColor: colors.error + '30' }]}>
                <AlertTriangle size={18} color={colors.error} strokeWidth={2.2} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[styles.warningTitle, { color: colors.error }]}>
                    Immediate Security Dispatch
                  </Text>
                  <Text style={[styles.warningText, { color: colors.textSecondary }]}>
                    This will alert all society administrators and security guards immediately.
                  </Text>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                  EMERGENCY DETAILS (OPTIONAL)
                </Text>
                <TextInput
                  style={[
                    styles.fieldInput,
                    { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.text },
                  ]}
                  value={message}
                  onChangeText={setMessage}
                  placeholder="Describe the emergency..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              <PrimaryButton
                label="Send SOS Alert Now"
                variant="danger"
                loading={triggerMutation.isPending}
                onPress={() => triggerMutation.mutate()}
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
  scroll: { paddingBottom: 32 },
  sosSection: { paddingHorizontal: 20, marginTop: 18 },
  sosCard: { alignItems: 'center', paddingVertical: 28, gap: 18 },
  sosOuterRing: {
    width: 196,
    height: 196,
    borderRadius: 98,
    backgroundColor: '#FFF1F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosInnerRing: {
    width: 164,
    height: 164,
    borderRadius: 82,
    backgroundColor: '#FFE4E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosCore: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: '#E11D48',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  sosLabel: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  sosSub: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '600' },
  warningPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
  },
  sosWarning: { fontSize: 12, fontWeight: '700' },
  loadingWrap: { padding: 40, alignItems: 'center' },
  alertCard: { marginHorizontal: 20, marginBottom: 10, padding: 14 },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  alertIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  alertInfo: { flex: 1, gap: 3 },
  alertMsg: { fontSize: 14, fontWeight: '700' },
  alertTime: { fontSize: 11, fontWeight: '500' },
  modalContainer: { flex: 1 },
  modalHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  modalClose: { fontSize: 15, fontWeight: '600' },
  modalContent: { padding: 20, gap: 18 },
  warningBox: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: 16, borderWidth: 1, alignItems: 'flex-start' },
  warningTitle: { fontSize: 14, fontWeight: '800' },
  warningText: { fontSize: 13, lineHeight: 19 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  fieldInput: { borderWidth: 1, borderRadius: 14, padding: 16, fontSize: 15, minHeight: 100 },
});
