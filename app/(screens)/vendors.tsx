import { View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { vendorAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

export default function VendorsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorAPI.getAll().then(r => r.data),
  });

  const vendors: any[] = data?.vendors || [];

  const CATEGORY_EMOJI: Record<string, string> = {
    PLUMBING: '🔧', ELECTRICAL: '⚡', CLEANING: '🧹', SECURITY: '🛡️',
    GARDENING: '🌱', PAINTING: '🎨', CARPENTRY: '🪚', OTHER: '🏪',
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient colors={['#f97316', '#ea580c']} style={styles.header}>
          <Text style={styles.headerTitle}>🏪 Approved Vendors</Text>
          <Text style={styles.headerSub}>{vendors.length} vendor{vendors.length !== 1 ? 's' : ''} available</Text>
        </LinearGradient>

        {isLoading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : vendors.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>🏪</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No vendors listed</Text>
          </View>
        ) : (
          vendors.map((v: any, i: number) => (
            <Animated.View key={v.id} entering={FadeInDown.delay(i * 60).duration(400)}>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <View style={styles.cardRow}>
                  <View style={[styles.vendorIcon, { backgroundColor: '#fff7ed' }]}>
                    <Text style={styles.vendorEmoji}>
                      {CATEGORY_EMOJI[v.category?.toUpperCase()] || CATEGORY_EMOJI.OTHER}
                    </Text>
                  </View>
                  <View style={styles.vendorInfo}>
                    <Text style={[styles.vendorName, { color: colors.text }]}>{v.name}</Text>
                    <Text style={[styles.vendorCat, { color: colors.textSecondary }]}>{v.category}</Text>
                    {v.phone && <Text style={[styles.vendorContact, { color: colors.textSecondary }]}>📞 {v.phone}</Text>}
                    {v.email && <Text style={[styles.vendorContact, { color: colors.textSecondary }]}>✉️ {v.email}</Text>}
                  </View>
                  {v.phone && (
                    <TouchableOpacity
                      onPress={() => Linking.openURL(`tel:${v.phone}`)}
                      style={styles.callBtn}
                    >
                      <LinearGradient colors={['#f97316', '#ea580c']} style={styles.callBtnGrad}>
                        <Text style={styles.callBtnText}>📞 Call</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  )}
                </View>
                {v.description && (
                  <Text style={[styles.vendorDesc, { color: colors.textMuted }]} numberOfLines={2}>{v.description}</Text>
                )}
                {v.rating && (
                  <Text style={[styles.vendorRating, { color: colors.textSecondary }]}>
                    {'⭐'.repeat(Math.round(v.rating))} {v.rating}/5
                  </Text>
                )}
              </View>
            </Animated.View>
          ))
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
  card: {
    marginHorizontal: 16, marginBottom: 12, borderRadius: 18, padding: 16, borderWidth: 1, gap: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  vendorIcon: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  vendorEmoji: { fontSize: 26 },
  vendorInfo: { flex: 1, gap: 2 },
  vendorName: { fontSize: 16, fontWeight: '700' },
  vendorCat: { fontSize: 12, textTransform: 'capitalize' },
  vendorContact: { fontSize: 12 },
  callBtn: { alignSelf: 'flex-start' },
  callBtnGrad: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99 },
  callBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  vendorDesc: { fontSize: 13, lineHeight: 20 },
  vendorRating: { fontSize: 13 },
});
