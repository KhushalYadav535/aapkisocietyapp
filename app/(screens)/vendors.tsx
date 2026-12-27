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
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { vendorAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import { PageHeader, SurfaceCard, EmptyState, StatusPill } from '../../components/EditorialUI';
import {
  Store,
  Wrench,
  Zap,
  Sparkles,
  ShieldCheck,
  Trees,
  Paintbrush,
  Hammer,
  Phone,
  Mail,
  Star,
} from 'lucide-react-native';

const CATEGORY_ICON: Record<string, { icon: any; color: string; bg: string }> = {
  PLUMBING: { icon: Wrench, color: '#0284C7', bg: '#F0F9FF' },
  ELECTRICAL: { icon: Zap, color: '#D97706', bg: '#FFFBEB' },
  CLEANING: { icon: Sparkles, color: '#059669', bg: '#ECFDF5' },
  SECURITY: { icon: ShieldCheck, color: '#4F46E5', bg: '#EEF2FF' },
  GARDENING: { icon: Trees, color: '#16A34A', bg: '#F0FDF4' },
  PAINTING: { icon: Paintbrush, color: '#DB2777', bg: '#FDF2F8' },
  CARPENTRY: { icon: Hammer, color: '#EA580C', bg: '#FFF7ED' },
  OTHER: { icon: Store, color: '#64748B', bg: '#F1F5F9' },
};

export default function VendorsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorAPI.getAll().then((r) => r.data),
  });

  const vendors: any[] = data?.vendors || [];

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
          eyebrow="VERIFIED DIRECTORY"
          title="Approved Vendors"
          subtitle={`${vendors.length} trusted service provider${vendors.length !== 1 ? 's' : ''}`}
        />

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : vendors.length === 0 ? (
          <EmptyState
            icon={Store}
            title="No vendors listed"
            subtitle="Society-approved plumbers, electricians, and service providers will appear here."
          />
        ) : (
          <View style={styles.list}>
            {vendors.map((v: any, i: number) => {
              const cfg = CATEGORY_ICON[v.category?.toUpperCase()] || CATEGORY_ICON.OTHER;
              const Icon = cfg.icon;
              return (
                <Animated.View key={v.id} entering={FadeInDown.delay(i * 45).duration(400)}>
                  <SurfaceCard style={styles.card}>
                    <View style={styles.cardRow}>
                      <View style={[styles.vendorIcon, { backgroundColor: cfg.bg }]}>
                        <Icon size={22} color={cfg.color} strokeWidth={2.1} />
                      </View>
                      <View style={styles.vendorInfo}>
                        <Text style={[styles.vendorName, { color: colors.text }]}>{v.name}</Text>
                        <StatusPill label={v.category || 'SERVICE'} color={cfg.color} bg={cfg.bg} />
                        {v.phone ? (
                          <View style={styles.contactRow}>
                            <Phone size={12} color={colors.textMuted} />
                            <Text style={[styles.vendorContact, { color: colors.textSecondary }]}>
                              {v.phone}
                            </Text>
                          </View>
                        ) : null}
                        {v.email ? (
                          <View style={styles.contactRow}>
                            <Mail size={12} color={colors.textMuted} />
                            <Text style={[styles.vendorContact, { color: colors.textSecondary }]}>
                              {v.email}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      {v.phone ? (
                        <TouchableOpacity
                          onPress={() => {
                            Haptics.selectionAsync();
                            Linking.openURL(`tel:${v.phone}`);
                          }}
                          activeOpacity={0.8}
                          style={[styles.callBtn, { backgroundColor: colors.text }]}
                        >
                          <Phone size={13} color={colors.surface} strokeWidth={2.3} />
                          <Text style={[styles.callBtnText, { color: colors.surface }]}>Call</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                    {v.description ? (
                      <Text style={[styles.vendorDesc, { color: colors.textMuted }]} numberOfLines={2}>
                        {v.description}
                      </Text>
                    ) : null}
                    {v.rating ? (
                      <View style={styles.ratingRow}>
                        <Star size={14} color="#F59E0B" fill="#F59E0B" />
                        <Text style={[styles.vendorRating, { color: colors.text }]}>{v.rating} / 5</Text>
                      </View>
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
  list: { paddingTop: 18 },
  loadingWrap: { padding: 60, alignItems: 'center' },
  card: { marginHorizontal: 20, marginBottom: 12, gap: 10 },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  vendorIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  vendorInfo: { flex: 1, gap: 5 },
  vendorName: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  vendorContact: { fontSize: 12, fontWeight: '500' },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
  },
  callBtnText: { fontSize: 12, fontWeight: '700' },
  vendorDesc: { fontSize: 13, lineHeight: 19 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  vendorRating: { fontSize: 12, fontWeight: '700' },
});
