import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Dimensions, StatusBar,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { Colors, Gradients } from '../../constants/Colors';
import { dashboardAPI, billingAPI, scrollerAPI } from '../../lib/api';
import {
  ReceiptText, AlertCircle, Bell, Users, Car, HeartPulse,
  Building, MessageCircle, CalendarClock, Store, Phone,
  ChevronRight, CircleUserRound, CheckCircle2, WalletCards
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const CARD_W = (width - 44) / 2;
const QA_ITEM_W = (width - 48) / 3;

const STAT_CFG = [
  { key: 'pending_bills',      label: 'Pending Bills',  icon: ReceiptText, grad: Gradients.orange, route: '/(tabs)/billing' },
  { key: 'pending_complaints', label: 'Open Issues',    icon: AlertCircle, grad: Gradients.error, route: '/(tabs)/complaints' },
  { key: 'active_notices',     label: 'Notices',        icon: Bell,        grad: Gradients.primary, route: '/(tabs)/notices' },
  { key: 'today_visitors',     label: 'Visitors Today', icon: Users,       grad: Gradients.success, route: '/(screens)/visitors' },
];

const QUICK_ACTIONS = [
  { icon: AlertCircle,   label: 'Raise Issue', route: '/(tabs)/complaints',           grad: Gradients.error },
  { icon: Users,         label: 'Visitors',    route: '/(screens)/visitors',          grad: Gradients.primary },
  { icon: HeartPulse,    label: 'SOS Alert',   route: '/(screens)/sos',               grad: Gradients.warning },
  { icon: Building,      label: 'Facilities',  route: '/(screens)/facilities',        grad: Gradients.success },
  { icon: Car,           label: 'Vehicles',    route: '/(screens)/vehicles',          grad: Gradients.royal },
  { icon: MessageCircle, label: 'Messages',    route: '/(screens)/messages',          grad: Gradients.info },
  { icon: CalendarClock, label: 'Meetings',    route: '/(screens)/meetings',          grad: Gradients.pink },
  { icon: Store,         label: 'Vendors',     route: '/(screens)/vendors',           grad: Gradients.orange },
  { icon: Phone,         label: 'Emergency',   route: '/(screens)/emergency-contacts',grad: Gradients.teal },
];

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data: dashData, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardAPI.getOverview().then(r => r.data),
  });
  const { data: billData } = useQuery({
    queryKey: ['billing-summary'],
    queryFn: () => billingAPI.getSummary().then(r => r.data?.summary),
  });
  const { data: scrollersData } = useQuery({
    queryKey: ['scrollers'],
    queryFn: () => scrollerAPI.getActive().then(r => r.data?.scrollers || []),
  });

  const stats = dashData?.stats;
  const activities = dashData?.activities || [];
  const scrollers: any[] = scrollersData || [];

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

  const heroGrad = theme === 'dark' 
    ? ['#0F172A', '#1E1B4B', '#312E81'] as const
    : ['#5B4FE9', '#6366F1', '#818CF8'] as const;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Hero Banner ── */}
        <Animated.View entering={FadeIn.duration(600)}>
          <LinearGradient
            colors={heroGrad}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            {/* decorative circles */}
            <View style={styles.heroCircle1} />
            <View style={styles.heroCircle2} />
            <View style={styles.heroCircle3} />

            <View style={styles.heroContent}>
              <View style={styles.heroHeader}>
                <View style={styles.heroGreetingContainer}>
                  <Text style={styles.heroGreeting}>{getGreeting()}</Text>
                  <Text style={styles.heroName}>{user?.first_name || 'Resident'}</Text>
                </View>
                <View style={styles.avatarContainer}>
                  <CircleUserRound size={36} color="#FFF" strokeWidth={1.5} />
                </View>
              </View>

              <View style={styles.heroBadges}>
                {user?.flat_number && (
                  <View style={styles.heroBadge}>
                    <Building size={14} color="#FFF" />
                    <Text style={styles.heroBadgeText}>
                      {user.wing ? `Wing ${user.wing} · ` : ''}{user.flat_number}
                    </Text>
                  </View>
                )}
                <View style={[styles.heroBadge, styles.activeBadge]}>
                  <View style={styles.activePulse} />
                  <Text style={styles.heroBadgeText}>Resident</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ── Scrolling Announcements ── */}
        {scrollers.length > 0 && (
          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollerRow}>
              {scrollers.map((s: any, i: number) => {
                const isUrgent = s.urgency_level === 'URGENT';
                const isImpt = s.urgency_level === 'IMPORTANT';
                return (
                  <View key={i} style={[styles.scrollerPill, {
                    backgroundColor: theme === 'dark' ? (isUrgent ? '#450a0a' : isImpt ? '#422006' : '#1e1b4b') : (isUrgent ? '#FEF2F2' : isImpt ? '#FFFBEB' : '#EEF2FF'),
                    borderColor: theme === 'dark' ? (isUrgent ? '#7f1d1d' : isImpt ? '#78350f' : '#312e81') : (isUrgent ? '#FECACA' : isImpt ? '#FDE68A' : '#E0E7FF'),
                  }]}>
                    <View style={[styles.scrollerDot, {
                      backgroundColor: isUrgent ? '#EF4444' : isImpt ? '#F59E0B' : '#5B4FE9',
                    }]} />
                    <Text style={[styles.scrollerText, {
                      color: theme === 'dark' ? '#f8fafc' : (isUrgent ? '#991B1B' : isImpt ? '#92400E' : '#3730A3'),
                    }]}>{s.message}</Text>
                  </View>
                );
              })}
            </ScrollView>
          </Animated.View>
        )}

        {/* ── Stat Cards ── */}
        {isLoading ? (
          <View style={styles.loadingRow}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : (
          <View style={styles.statsGrid}>
            {STAT_CFG.map((cfg, i) => (
              <Animated.View key={cfg.key} entering={FadeInDown.delay(150 + i * 60).duration(500)}>
                <TouchableOpacity onPress={() => router.push(cfg.route as any)} activeOpacity={0.7}>
                  <View style={[styles.statCard, { 
                    width: CARD_W, backgroundColor: colors.card, borderColor: colors.cardBorder,
                    shadowColor: theme === 'dark' ? '#000' : cfg.grad[0], shadowOpacity: theme === 'dark' ? 0.4 : 0.08
                  }]}>
                    <LinearGradient colors={cfg.grad} style={styles.statIconCircle}>
                      <cfg.icon size={20} color="#FFF" strokeWidth={2.5} />
                    </LinearGradient>
                    <View style={styles.statContent}>
                      <Text style={[styles.statValue, { color: colors.text }]}>{stats?.[cfg.key] ?? 0}</Text>
                      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{cfg.label}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        )}

        {/* ── Billing Snapshot ── */}
        {billData && (
          <Animated.View entering={FadeInDown.delay(400).duration(500)}>
            <TouchableOpacity onPress={() => router.push('/(tabs)/billing')} activeOpacity={0.85}>
              <LinearGradient 
                colors={theme === 'dark' ? ['#111827', '#1E293B'] : ['#FFFFFF', '#F8FAFF']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={[styles.billSection, { 
                  borderColor: colors.cardBorder,
                  shadowColor: theme === 'dark' ? '#000' : '#4F46E5', shadowOpacity: theme === 'dark' ? 0.3 : 0.05
                }]}
              >
                <View style={styles.billHeader}>
                  <View style={styles.billTitleRow}>
                    <LinearGradient colors={Gradients.success} style={styles.billIconBox}>
                      <WalletCards size={18} color="#FFF" strokeWidth={2} />
                    </LinearGradient>
                    <Text style={[styles.billTitle, { color: colors.text }]}>Billing Snapshot</Text>
                  </View>
                  <ChevronRight size={20} color={colors.textMuted} />
                </View>
                <View style={styles.billStats}>
                  {[
                    { label: 'Total Billed', val: fmt(billData.total_billed), color: colors.text },
                    { label: 'Collected', val: fmt(billData.total_collected), color: '#10B981' },
                    { label: 'Outstanding', val: fmt(billData.outstanding), color: '#EF4444' },
                  ].map((item, i) => (
                    <View key={i} style={styles.billStatItem}>
                      <Text style={[styles.billStatVal, { color: item.color }]}>{item.val}</Text>
                      <Text style={[styles.billStatLabel, { color: colors.textMuted }]}>{item.label}</Text>
                    </View>
                  ))}
                </View>
                <View style={[styles.progressTrack, { backgroundColor: colors.background }]}>
                  <LinearGradient
                    colors={Gradients.success}
                    style={[styles.progressBar, { width: `${Math.min(billData.collection_rate || 0, 100)}%` }]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* ── Quick Actions ── */}
        <Animated.View entering={FadeInDown.delay(450).duration(500)}>
          <Text style={[styles.sectionHeading, { color: colors.text }]}>Quick Actions</Text>
          <View style={[styles.qaCard, { 
            backgroundColor: colors.card, borderColor: colors.cardBorder,
            shadowColor: theme === 'dark' ? '#000' : '#4F46E5', shadowOpacity: theme === 'dark' ? 0.2 : 0.03
          }]}>
            <View style={styles.qaGrid}>
              {QUICK_ACTIONS.map((qa, i) => (
                <Animated.View key={i} entering={FadeInDown.delay(460 + i * 30).duration(400)} style={{ width: '33.33%' }}>
                  <TouchableOpacity onPress={() => router.push(qa.route as any)} activeOpacity={0.7} style={styles.qaItem}>
                    <LinearGradient colors={qa.grad} style={styles.qaIconBox}>
                      <qa.icon size={22} color="#FFF" strokeWidth={2} />
                    </LinearGradient>
                    <Text style={[styles.qaLabel, { color: colors.textSecondary }]}>{qa.label}</Text>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* ── Recent Activity ── */}
        {activities.length > 0 && (
          <Animated.View entering={FadeInDown.delay(560).duration(500)}>
            <Text style={[styles.sectionHeading, { color: colors.text }]}>Recent Activity</Text>
            <View style={[styles.activityCard, { 
              backgroundColor: colors.card, borderColor: colors.cardBorder,
              shadowColor: theme === 'dark' ? '#000' : '#4F46E5', shadowOpacity: theme === 'dark' ? 0.2 : 0.03
            }]}>
              {activities.slice(0, 5).map((act: any, i: number, arr: any[]) => {
                const isPayment = act.type === 'payment';
                const isComplaint = act.type === 'complaint';
                
                const IconComponent = isPayment ? ReceiptText : isComplaint ? AlertCircle : Bell;
                const grad = isPayment ? Gradients.success : isComplaint ? Gradients.orange : Gradients.primary;

                return (
                  <View key={i} style={[styles.actRow, { borderBottomColor: colors.separator, borderBottomWidth: i === arr.length - 1 ? 0 : 1 }]}>
                    <LinearGradient colors={grad} style={styles.actIcon}>
                      <IconComponent size={16} color="#FFF" strokeWidth={2.5} />
                    </LinearGradient>
                    <View style={styles.actContent}>
                      <Text style={[styles.actTitle, { color: colors.text }]} numberOfLines={1}>
                        {act.title || `Payment · ₹${act.amount || 0}`}
                      </Text>
                      <Text style={[styles.actDate, { color: colors.textMuted }]}>
                        {new Date(act.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </Text>
                    </View>
                    {act.status && (
                      <View style={[styles.actBadge, {
                        backgroundColor: theme === 'dark' ? colors.surfaceSecondary : ((act.status === 'RESOLVED' || act.status === 'PAID') ? '#ECFDF5' : '#FFFBEB'),
                      }]}>
                        {(act.status === 'RESOLVED' || act.status === 'PAID') ? (
                          <CheckCircle2 size={12} color="#10B981" style={{ marginRight: 4 }} />
                        ) : null}
                        <Text style={[styles.actBadgeText, {
                          color: (act.status === 'RESOLVED' || act.status === 'PAID') ? '#10B981' : '#F59E0B',
                        }]}>{act.status}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </Animated.View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },

  hero: {
    paddingTop: 60,
    paddingHorizontal: 20, 
    paddingBottom: 28,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  heroCircle1: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(255,255,255,0.08)', top: -100, right: -100,
  },
  heroCircle2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.05)', bottom: -80, left: -40,
  },
  heroCircle3: {
    position: 'absolute', width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.09)', top: 40, right: 120,
  },
  heroContent: { zIndex: 1 },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  heroGreetingContainer: { gap: 4 },
  heroGreeting: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1.5 },
  heroName: { fontSize: 30, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
  avatarContainer: { 
    width: 54, height: 54, borderRadius: 27, 
    backgroundColor: 'rgba(255,255,255,0.2)', 
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
  },
  heroBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99,
  },
  activeBadge: { backgroundColor: 'rgba(16,185,129,0.25)', borderColor: 'rgba(16,185,129,0.4)' },
  activePulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#34D399', shadowColor: '#34D399', shadowOpacity: 0.8, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  heroBadgeText: { fontSize: 13, color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.3 },

  scrollerRow: { paddingHorizontal: 16, gap: 10, paddingVertical: 12 },
  scrollerPill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99, borderWidth: 1,
  },
  scrollerDot: { width: 6, height: 6, borderRadius: 3 },
  scrollerText: { fontSize: 13, fontWeight: '600', maxWidth: 240 },

  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 12,
    paddingHorizontal: 16, marginTop: 16, marginBottom: 8,
  },
  statCard: {
    borderRadius: 24, padding: 18,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20, elevation: 5,
  },
  statIconCircle: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  statContent: { gap: 2 },
  statValue: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  statLabel: { fontSize: 12, fontWeight: '600' },
  loadingRow: { paddingVertical: 40, alignItems: 'center' },

  billSection: {
    marginHorizontal: 16, marginTop: 16, borderRadius: 24, padding: 22,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20, elevation: 5,
  },
  billHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  billTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  billIconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  billTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  billStats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  billStatItem: { alignItems: 'flex-start', flex: 1 },
  billStatVal: { fontSize: 17, fontWeight: '800' },
  billStatLabel: { fontSize: 11, marginTop: 4, fontWeight: '600' },
  progressTrack: { height: 8, borderRadius: 99, overflow: 'hidden' },
  progressBar: { height: '100%', borderRadius: 99 },

  sectionHeading: { fontSize: 18, fontWeight: '800', marginHorizontal: 20, marginTop: 28, marginBottom: 16, letterSpacing: -0.5 },
  qaCard: {
    marginHorizontal: 16, borderRadius: 28, paddingVertical: 20, paddingHorizontal: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20, elevation: 5,
  },
  qaGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  qaItem: { alignItems: 'center', paddingVertical: 14, gap: 10 },
  qaIconBox: {
    width: 56, height: 56, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  qaLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center' },

  activityCard: {
    marginHorizontal: 16, borderRadius: 24, borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20, elevation: 5,
  },
  actRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  actIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actContent: { flex: 1, gap: 4 },
  actTitle: { fontSize: 14, fontWeight: '700' },
  actDate: { fontSize: 12 },
  actBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, flexDirection: 'row', alignItems: 'center' },
  actBadgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
});
