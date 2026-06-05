import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { facilityAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

export default function FacilitiesScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => facilityAPI.getAll().then(r => r.data),
  });

  const facilities: any[] = data?.facilities || [];

  const FACILITY_EMOJIS: Record<string, string> = {
    GYM: '💪', POOL: '🏊', CLUBHOUSE: '🏛️', GARDEN: '🌳',
    TENNIS: '🎾', BADMINTON: '🏸', PLAYGROUND: '🛝', HALL: '🎪',
    DEFAULT: '🏢',
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient colors={['#10b981', '#059669']} style={styles.header}>
          <Text style={styles.headerTitle}>🏢 Facilities</Text>
          <Text style={styles.headerSub}>Book society amenities</Text>
        </LinearGradient>

        {isLoading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : facilities.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>🏢</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No facilities available</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {facilities.map((f: any, i: number) => {
              const emoji = FACILITY_EMOJIS[f.name?.toUpperCase().split(' ')[0]] || FACILITY_EMOJIS.DEFAULT;
              const isAvailable = f.is_available !== false;
              return (
                <Animated.View key={f.id} entering={FadeInDown.delay(i * 80).duration(400)} style={styles.gridItem}>
                  <TouchableOpacity
                    onPress={() => {
                      if (!isAvailable) { Alert.alert('Unavailable', 'This facility is currently unavailable.'); return; }
                      Alert.alert(f.name, `Capacity: ${f.capacity || 'N/A'}\n\nBooking via the society admin. Please contact your society manager to book this facility.`);
                    }}
                    activeOpacity={0.8}
                    style={[styles.facilityCard, { backgroundColor: colors.card, borderColor: colors.cardBorder, opacity: isAvailable ? 1 : 0.6 }]}
                  >
                    <View style={[styles.facilityIcon, { backgroundColor: isAvailable ? '#eef2ff' : colors.surfaceSecondary }]}>
                      <Text style={styles.facilityEmoji}>{emoji}</Text>
                    </View>
                    <Text style={[styles.facilityName, { color: colors.text }]} numberOfLines={1}>{f.name}</Text>
                    {f.capacity && <Text style={[styles.facilityCap, { color: colors.textMuted }]}>Cap: {f.capacity}</Text>}
                    <View style={[styles.availBadge, { backgroundColor: isAvailable ? '#ecfdf5' : '#fef2f2' }]}>
                      <Text style={[styles.availText, { color: isAvailable ? '#065f46' : '#b91c1c' }]}>
                        {isAvailable ? 'Available' : 'Unavailable'}
                      </Text>
                    </View>
                    {f.booking_price && (
                      <Text style={[styles.facilityPrice, { color: colors.primary }]}>₹{f.booking_price}/hr</Text>
                    )}
                  </TouchableOpacity>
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
  header: { margin: 16, borderRadius: 20, padding: 20 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  loadingWrap: { padding: 40, alignItems: 'center' },
  emptyWrap: { padding: 60, alignItems: 'center', gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16 },
  gridItem: { width: '47%' },
  facilityCard: {
    borderRadius: 18, padding: 16, borderWidth: 1, alignItems: 'center', gap: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  facilityIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  facilityEmoji: { fontSize: 28 },
  facilityName: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
  facilityCap: { fontSize: 12 },
  availBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  availText: { fontSize: 11, fontWeight: '700' },
  facilityPrice: { fontSize: 13, fontWeight: '700' },
});
