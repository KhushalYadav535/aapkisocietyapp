import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { facilityAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors, Typography } from '../../constants/Colors';
import {
  PageHeader,
  SurfaceCard,
  StatusPill,
  EmptyState,
} from '../../components/EditorialUI';
import {
  Building2,
  Dumbbell,
  Waves,
  Trees,
  Trophy,
  Sparkles,
  Users,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const CARD_W = (width - 52) / 2;

const FACILITY_ICONS: Record<string, { icon: any; color: string; bg: string }> = {
  GYM: { icon: Dumbbell, color: '#EA580C', bg: '#FFF7ED' },
  POOL: { icon: Waves, color: '#0284C7', bg: '#F0F9FF' },
  CLUBHOUSE: { icon: Sparkles, color: '#4F46E5', bg: '#EEF2FF' },
  GARDEN: { icon: Trees, color: '#059669', bg: '#ECFDF5' },
  TENNIS: { icon: Trophy, color: '#D97706', bg: '#FFFBEB' },
  BADMINTON: { icon: Trophy, color: '#7C3AED', bg: '#F5F3FF' },
  HALL: { icon: Building2, color: '#DB2777', bg: '#FDF2F8' },
  DEFAULT: { icon: Building2, color: '#4F46E5', bg: '#EEF2FF' },
};

export default function FacilitiesScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => facilityAPI.getAll().then((r) => r.data),
  });

  const facilities: any[] = data?.facilities || [];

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
          eyebrow="AMENITIES"
          title="Facilities"
          subtitle="Explore and book society clubhouses & courts"
        />

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : facilities.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No facilities available"
            subtitle="Society amenities configured by your admin will appear here."
          />
        ) : (
          <View style={styles.grid}>
            {facilities.map((f: any, i: number) => {
              const key = f.name?.toUpperCase().split(' ')[0] || 'DEFAULT';
              const cfg = FACILITY_ICONS[key] || FACILITY_ICONS.DEFAULT;
              const Icon = cfg.icon;
              const isAvailable = f.is_available !== false;
              return (
                <Animated.View
                  key={f.id}
                  entering={FadeInDown.delay(i * 60).duration(400)}
                  style={{ width: CARD_W }}
                >
                  <SurfaceCard
                    onPress={() => {
                      if (!isAvailable) {
                        Alert.alert('Unavailable', 'This facility is currently unavailable.');
                        return;
                      }
                      Alert.alert(
                        f.name,
                        `Capacity: ${f.capacity || 'N/A'}\n\nBooking is managed via the society admin desk. Please contact your society manager to reserve this slot.`
                      );
                    }}
                    style={[styles.facilityCard, !isAvailable ? { opacity: 0.6 } : undefined]}
                  >
                    <View style={[styles.facilityIcon, { backgroundColor: cfg.bg }]}>
                      <Icon size={24} color={cfg.color} strokeWidth={2} />
                    </View>
                    <Text style={[styles.facilityName, { color: colors.text }]} numberOfLines={1}>
                      {f.name}
                    </Text>
                    {f.capacity ? (
                      <View style={styles.capRow}>
                        <Users size={12} color={colors.textMuted} />
                        <Text style={[styles.facilityCap, { color: colors.textSecondary }]}>
                          Cap: {f.capacity}
                        </Text>
                      </View>
                    ) : null}
                    <StatusPill
                      label={isAvailable ? 'Available' : 'Unavailable'}
                      color={isAvailable ? colors.success : colors.error}
                      bg={isAvailable ? colors.successBg : colors.errorBg}
                      dot
                    />
                    {f.booking_price ? (
                      <Text style={[styles.facilityPrice, Typography.tabular, { color: colors.primary }]}>
                        ₹{f.booking_price}/hr
                      </Text>
                    ) : null}
                  </SurfaceCard>
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },
  loadingWrap: { padding: 60, alignItems: 'center' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 18,
  },
  facilityCard: {
    padding: 16,
    alignItems: 'center',
    gap: 9,
  },
  facilityIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  facilityName: { fontSize: 15, fontWeight: '700', textAlign: 'center', letterSpacing: -0.2 },
  capRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  facilityCap: { fontSize: 12, fontWeight: '500' },
  facilityPrice: { fontSize: 13, fontWeight: '800', marginTop: 2 },
});
