import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { emergencyContactAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors, Typography } from '../../constants/Colors';
import { PageHeader, SurfaceCard, SectionHeader } from '../../components/EditorialUI';
import {
  Shield,
  Flame,
  Ambulance,
  HeartPulse,
  Building2,
  Phone,
  Hospital,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const QUICK_W = (width - 52) / 2;

const CATEGORY_ICON: Record<string, { icon: any; color: string; bg: string }> = {
  POLICE: { icon: Shield, color: '#1D4ED8', bg: '#EFF6FF' },
  FIRE: { icon: Flame, color: '#E11D48', bg: '#FFF1F2' },
  AMBULANCE: { icon: Ambulance, color: '#059669', bg: '#ECFDF5' },
  HOSPITAL: { icon: Hospital, color: '#0284C7', bg: '#F0F9FF' },
  SECURITY: { icon: Shield, color: '#4F46E5', bg: '#EEF2FF' },
  SOCIETY: { icon: Building2, color: '#D97706', bg: '#FFFBEB' },
  OTHER: { icon: Phone, color: '#475569', bg: '#F1F5F9' },
};

const NATIONAL_EMERGENCY = [
  { label: 'Police', number: '100', icon: Shield, color: '#1D4ED8', bg: '#EFF6FF' },
  { label: 'Fire Brigade', number: '101', icon: Flame, color: '#E11D48', bg: '#FFF1F2' },
  { label: 'Ambulance', number: '108', icon: Ambulance, color: '#059669', bg: '#ECFDF5' },
  { label: 'Disaster Help', number: '1078', icon: HeartPulse, color: '#D97706', bg: '#FFFBEB' },
];

export default function EmergencyContactsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['emergency-contacts'],
    queryFn: () => emergencyContactAPI.getAll().then((r) => r.data),
  });

  const contacts: any[] = data?.contacts || data?.emergency_contacts || [];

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
          eyebrow="HELPLINES"
          title="Emergency Contacts"
          subtitle="Tap any number to dial immediately"
        />

        <SectionHeader title="NATIONAL HELPLINES" />
        <Animated.View entering={FadeInDown.delay(40).duration(450)} style={styles.quickGrid}>
          {NATIONAL_EMERGENCY.map((c, i) => {
            const Icon = c.icon;
            return (
              <SurfaceCard
                key={i}
                onPress={() => Linking.openURL(`tel:${c.number}`)}
                style={[styles.quickCard, { width: QUICK_W }]}
              >
                <View style={styles.quickTopRow}>
                  <View style={[styles.quickIcon, { backgroundColor: c.bg }]}>
                    <Icon size={18} color={c.color} strokeWidth={2.2} />
                  </View>
                  <Phone size={15} color={colors.textMuted} />
                </View>
                <Text style={[styles.quickNumber, Typography.tabular, { color: colors.text }]}>
                  {c.number}
                </Text>
                <Text style={[styles.quickLabel, { color: colors.textSecondary }]}>{c.label}</Text>
              </SurfaceCard>
            );
          })}
        </Animated.View>

        {contacts.length > 0 && (
          <>
            <SectionHeader title="SOCIETY CONTACTS" />
            {isLoading ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : (
              contacts.map((c: any, i: number) => {
                const cat = c.category?.toUpperCase() || 'OTHER';
                const cfg = CATEGORY_ICON[cat] || CATEGORY_ICON.OTHER;
                const Icon = cfg.icon;
                return (
                  <Animated.View key={c.id || i} entering={FadeInDown.delay(80 + i * 45).duration(400)}>
                    <SurfaceCard style={styles.contactCard}>
                      <View style={styles.contactRow}>
                        <View style={[styles.contactIcon, { backgroundColor: cfg.bg }]}>
                          <Icon size={20} color={cfg.color} strokeWidth={2.2} />
                        </View>
                        <View style={styles.contactInfo}>
                          <Text style={[styles.contactName, { color: colors.text }]}>{c.name}</Text>
                          <Text style={[styles.contactRole, { color: colors.textSecondary }]}>
                            {c.role || c.category}
                          </Text>
                          {c.phone ? (
                            <Text style={[styles.contactPhone, Typography.tabular, { color: colors.textMuted }]}>
                              {c.phone}
                            </Text>
                          ) : null}
                        </View>
                        {c.phone ? (
                          <TouchableOpacity
                            onPress={() => {
                              Haptics.selectionAsync();
                              Linking.openURL(`tel:${c.phone}`);
                            }}
                            style={[styles.callBtn, { backgroundColor: colors.text }]}
                          >
                            <Phone size={13} color={colors.surface} strokeWidth={2.3} />
                            <Text style={[styles.callBtnText, { color: colors.surface }]}>Call</Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </SurfaceCard>
                  </Animated.View>
                );
              })
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
  },
  quickCard: { padding: 16, gap: 8 },
  quickTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  quickIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickNumber: { fontSize: 26, fontWeight: '800', letterSpacing: -0.8 },
  quickLabel: { fontSize: 12, fontWeight: '600' },
  loadingWrap: { padding: 40, alignItems: 'center' },
  contactCard: { marginHorizontal: 20, marginBottom: 10, padding: 15 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  contactIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  contactInfo: { flex: 1, gap: 2 },
  contactName: { fontSize: 15, fontWeight: '700' },
  contactRole: { fontSize: 12, fontWeight: '500' },
  contactPhone: { fontSize: 12, fontWeight: '600' },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
  },
  callBtnText: { fontSize: 12, fontWeight: '700' },
});
