import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { Colors, Typography } from '../../constants/Colors';
import { dashboardAPI, billingAPI, scrollerAPI } from '../../lib/api';
import {
  SurfaceCard,
  SectionHeader,
  StatusPill,
  PressableScale,
} from '../../components/EditorialUI';
import {
  ReceiptText,
  AlertCircle,
  Bell,
  Users,
  Car,
  ShieldAlert,
  Building2,
  MessageCircle,
  CalendarClock,
  Store,
  Phone,
  WalletCards,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const QA_TILE_W = (width - 60) / 3;

const SERVICE_TILES = [
  { icon: AlertCircle, label: 'Raise Issue', route: '/(tabs)/complaints', color: '#BE123C', bg: '#FFF1F2' },
  { icon: Building2, label: 'Facilities', route: '/(screens)/facilities', color: '#047857', bg: '#ECFDF5' },
  { icon: Car, label: 'Vehicles', route: '/(screens)/vehicles', color: '#6D28D9', bg: '#F5F3FF' },
  { icon: MessageCircle, label: 'Messages', route: '/(screens)/messages', color: '#0369A1', bg: '#F0F9FF' },
  { icon: CalendarClock, label: 'Meetings', route: '/(screens)/meetings', color: '#BE185D', bg: '#FDF2F8' },
  { icon: Store, label: 'Vendors', route: '/(screens)/vendors', color: '#C2410C', bg: '#FFF7ED' },
  { icon: Phone, label: 'Helplines', route: '/(screens)/emergency-contacts', color: '#0F766E', bg: '#F0FDFA' },
  { icon: Bell, label: 'Alerts', route: '/(screens)/notifications', color: '#3B49DF', bg: '#EEF0FC' },
  { icon: ReceiptText, label: 'Invoices', route: '/(tabs)/billing', color: '#B45309', bg: '#FFFBEB' },
];

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const isDark = theme === 'dark';

  const { data: dashData, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardAPI.getOverview().then((r) => r.data),
  });
  const { data: billData } = useQuery({
    queryKey: ['billing-summary'],
    queryFn: () => billingAPI.getSummary().then((r) => r.data?.summary),
  });
  const { data: scrollersData } = useQuery({
    queryKey: ['scrollers'],
    queryFn: () => scrollerAPI.getActive().then((r) => r.data?.scrollers || []),
  });

  const stats = dashData?.stats;
  const activities = dashData?.activities || [];
  const scrollers: any[] = scrollersData || [];

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'GOOD MORNING';
    if (h < 17) return 'GOOD AFTERNOON';
    return 'GOOD EVENING';
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(n || 0);

  const initials = `${(user?.first_name || 'R')[0]}${(user?.last_name || '')[0] || ''}`.toUpperCase();
  const outstanding = Number(billData?.outstanding || 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={styles.scroll}
      >
        {/* ── Quiet Luxury Editorial Header ── */}
        <Animated.View
          entering={FadeIn.duration(400)}
          style={[
            styles.hero,
            { backgroundColor: colors.surface, borderBottomColor: colors.cardBorder },
          ]}
        >
          <View style={styles.heroTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.eyebrow, { color: colors.primary }]}>{getGreeting()}</Text>
              <Text style={[styles.heroName, Typography.serif, { color: colors.text }]} numberOfLines={1}>
                {user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'Resident'}
              </Text>
            </View>

            <View style={styles.heroActions}>
              <PressableScale
                onPress={() => router.push('/(screens)/notifications')}
                style={[
                  styles.iconBtn,
                  { backgroundColor: colors.card, borderColor: colors.cardBorder },
                ]}
              >
                <Bell size={19} color={colors.text} strokeWidth={2} />
                <View style={[styles.notifBadgeDot, { backgroundColor: colors.primary }]} />
              </PressableScale>
              <PressableScale
                onPress={() => router.push('/(tabs)/profile')}
                style={[styles.avatarBtn, { backgroundColor: colors.text }]}
              >
                <Text style={[styles.avatarText, { color: colors.surface }]}>{initials}</Text>
              </PressableScale>
            </View>
          </View>

          <View style={styles.heroBadges}>
            {user?.flat_number ? (
              <View
                style={[
                  styles.metaPill,
                  { backgroundColor: colors.card, borderColor: colors.cardBorder },
                ]}
              >
                <Building2 size={13} color={colors.textSecondary} strokeWidth={2.2} />
                <Text style={[styles.metaPillText, { color: colors.text }]}>
                  {user.wing ? `Wing ${user.wing} · ` : ''}
                  {user.flat_number}
                </Text>
              </View>
            ) : null}
            <View
              style={[
                styles.metaPill,
                { backgroundColor: colors.successBg, borderColor: colors.success + '30' },
              ]}
            >
              <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.metaPillText, { color: colors.success }]}>
                {user?.role || 'Resident'}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* ── Live Scroller Ticker ── */}
        {scrollers.length > 0 && (
          <Animated.View entering={FadeInDown.delay(60).duration(400)}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.scrollerRow}
            >
              {scrollers.map((s: any, i: number) => {
                const isUrgent = s.urgency_level === 'URGENT';
                const isImpt = s.urgency_level === 'IMPORTANT';
                const bg = isUrgent ? colors.errorBg : isImpt ? colors.warningBg : colors.primaryLight;
                const dot = isUrgent ? colors.error : isImpt ? colors.warning : colors.primary;
                return (
                  <View
                    key={i}
                    style={[styles.scrollerPill, { backgroundColor: bg, borderColor: dot + '30' }]}
                  >
                    <View style={[styles.scrollerDot, { backgroundColor: dot }]} />
                    <Text style={[styles.scrollerText, { color: dot }]}>{s.message}</Text>
                  </View>
                );
              })}
            </ScrollView>
          </Animated.View>
        )}

        {/* ── Awwwards Asymmetrical 58/42 Bento Grid ── */}
        {isLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <Animated.View entering={FadeInDown.delay(90).duration(450)} style={styles.asymSection}>
            <View style={styles.asymRow}>
              {/* Left Tall Residence Ledger Card (58%) */}
              <PressableScale
                onPress={() => router.push('/(tabs)/billing')}
                style={styles.asymLeft}
              >
                <LinearGradient
                  colors={isDark ? ['#111827', '#1E1B4B'] : ['#FFFFFF', '#F3F4FC']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                    styles.ledgerBento,
                    { borderColor: isDark ? '#2E3650' : '#DFE3F5' },
                  ]}
                >
                  <View style={styles.ledgerOrb} />
                  <View style={styles.ledgerTop}>
                    <View style={[styles.ledgerIcon, { backgroundColor: colors.primaryLight }]}>
                      <WalletCards size={16} color={colors.primary} strokeWidth={2.2} />
                    </View>
                    <ArrowUpRight size={16} color={colors.primary} strokeWidth={2.2} />
                  </View>

                  <View style={styles.ledgerBody}>
                    <Text style={[styles.ledgerEyebrow, { color: colors.primary }]}>
                      RESIDENCE LEDGER
                    </Text>
                    <Text
                      style={[styles.ledgerAmount, Typography.serif, Typography.tabular, { color: colors.text }]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {outstanding > 0 ? fmt(outstanding) : 'All Clear'}
                    </Text>
                    <Text style={[styles.ledgerSub, { color: colors.textSecondary }]}>
                      {outstanding > 0 ? 'Outstanding dues' : 'No dues pending'}
                    </Text>
                  </View>

                  <View style={styles.ledgerFooter}>
                    <View style={styles.ledgerRateRow}>
                      <Text style={[styles.ledgerRateLabel, { color: colors.textMuted }]}>
                        Collection
                      </Text>
                      <Text style={[styles.ledgerRateVal, Typography.tabular, { color: colors.text }]}>
                        {billData?.collection_rate || 0}%
                      </Text>
                    </View>
                    <View style={[styles.progressTrack, { backgroundColor: isDark ? '#1E293B' : '#E5E8F5' }]}>
                      <View
                        style={[
                          styles.progressBar,
                          {
                            backgroundColor: colors.primary,
                            width: `${Math.min(billData?.collection_rate || 0, 100)}%`,
                          },
                        ]}
                      />
                    </View>
                  </View>
                </LinearGradient>
              </PressableScale>

              {/* Right Stacked 2 Compact Cards (42%) */}
              <View style={styles.asymRight}>
                <SurfaceCard
                  onPress={() => router.push('/(tabs)/billing')}
                  style={styles.compactBento}
                >
                  <View style={styles.compactTop}>
                    <View style={[styles.compactIcon, { backgroundColor: '#FFF7ED' }]}>
                      <ReceiptText size={15} color="#C2410C" strokeWidth={2.3} />
                    </View>
                    <ArrowUpRight size={14} color={colors.textMuted} />
                  </View>
                  <Text style={[styles.compactVal, Typography.serif, Typography.tabular, { color: colors.text }]}>
                    {stats?.pending_bills ?? 0}
                  </Text>
                  <Text style={[styles.compactLabel, { color: colors.textSecondary }]}>
                    Pending Bills
                  </Text>
                </SurfaceCard>

                <SurfaceCard
                  onPress={() => router.push('/(tabs)/complaints')}
                  style={styles.compactBento}
                >
                  <View style={styles.compactTop}>
                    <View style={[styles.compactIcon, { backgroundColor: '#FFF1F2' }]}>
                      <AlertCircle size={15} color="#BE123C" strokeWidth={2.3} />
                    </View>
                    <ArrowUpRight size={14} color={colors.textMuted} />
                  </View>
                  <Text style={[styles.compactVal, Typography.serif, Typography.tabular, { color: colors.text }]}>
                    {stats?.pending_complaints ?? 0}
                  </Text>
                  <Text style={[styles.compactLabel, { color: colors.textSecondary }]}>
                    Open Issues
                  </Text>
                </SurfaceCard>
              </View>
            </View>

            {/* Second Bento Row: Notices & Visitors */}
            <View style={styles.secondaryBentoRow}>
              <SurfaceCard
                onPress={() => router.push('/(tabs)/notices')}
                style={styles.halfBento}
              >
                <View style={styles.compactTop}>
                  <View style={[styles.compactIcon, { backgroundColor: colors.primaryLight }]}>
                    <Bell size={15} color={colors.primary} strokeWidth={2.3} />
                  </View>
                  <Text style={[styles.halfBadgeText, { color: colors.primary }]}>CIRCULARS</Text>
                </View>
                <View style={styles.halfBottom}>
                  <Text style={[styles.halfVal, Typography.serif, Typography.tabular, { color: colors.text }]}>
                    {stats?.active_notices ?? 0}
                  </Text>
                  <Text style={[styles.compactLabel, { color: colors.textSecondary }]}>
                    Active Notices
                  </Text>
                </View>
              </SurfaceCard>

              <SurfaceCard
                onPress={() => router.push('/(screens)/visitors')}
                style={styles.halfBento}
              >
                <View style={styles.compactTop}>
                  <View style={[styles.compactIcon, { backgroundColor: colors.successBg }]}>
                    <Users size={15} color={colors.success} strokeWidth={2.3} />
                  </View>
                  <Text style={[styles.halfBadgeText, { color: colors.success }]}>GATE LOG</Text>
                </View>
                <View style={styles.halfBottom}>
                  <Text style={[styles.halfVal, Typography.serif, Typography.tabular, { color: colors.text }]}>
                    {stats?.today_visitors ?? 0}
                  </Text>
                  <Text style={[styles.compactLabel, { color: colors.textSecondary }]}>
                    Visitors Today
                  </Text>
                </View>
              </SurfaceCard>
            </View>
          </Animated.View>
        )}

        {/* ── Featured + Bento Quick Actions ── */}
        <Animated.View entering={FadeInDown.delay(240).duration(450)}>
          <SectionHeader title="QUICK ACTIONS" />

          <View style={styles.featuredActionsRow}>
            <PressableScale
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push('/(screens)/sos');
              }}
              style={[
                styles.featuredCard,
                {
                  backgroundColor: isDark ? '#2A0F18' : '#FFF5F6',
                  borderColor: isDark ? '#5C1B2D' : '#FECDD3',
                },
              ]}
            >
              <View style={styles.featuredTop}>
                <View style={[styles.featuredIcon, { backgroundColor: '#BE123C' }]}>
                  <ShieldAlert size={18} color="#FFFFFF" strokeWidth={2.3} />
                </View>
                <ArrowUpRight size={16} color="#BE123C" strokeWidth={2.2} />
              </View>
              <Text style={[styles.featuredTitle, Typography.serif, { color: isDark ? '#FDA4AF' : '#881337' }]}>
                SOS Alert
              </Text>
              <Text style={[styles.featuredSub, { color: isDark ? '#FB7185' : '#BE123C' }]}>
                24×7 Security Dispatch
              </Text>
            </PressableScale>

            <PressableScale
              onPress={() => router.push('/(screens)/visitors')}
              style={[
                styles.featuredCard,
                {
                  backgroundColor: isDark ? '#171C36' : '#F3F4FC',
                  borderColor: isDark ? '#2E3666' : '#DFE3F5',
                },
              ]}
            >
              <View style={styles.featuredTop}>
                <View style={[styles.featuredIcon, { backgroundColor: '#3B49DF' }]}>
                  <Users size={18} color="#FFFFFF" strokeWidth={2.3} />
                </View>
                <ArrowUpRight size={16} color="#3B49DF" strokeWidth={2.2} />
              </View>
              <Text style={[styles.featuredTitle, Typography.serif, { color: isDark ? '#C7D2FE' : '#1E1B4B' }]}>
                Visitor Pass
              </Text>
              <Text style={[styles.featuredSub, { color: isDark ? '#A5B4FC' : '#3B49DF' }]}>
                Gate & Pre-approve
              </Text>
            </PressableScale>
          </View>

          <View style={styles.qaGridWrap}>
            {SERVICE_TILES.map((qa, i) => {
              const Icon = qa.icon;
              return (
                <PressableScale
                  key={i}
                  onPress={() => router.push(qa.route as any)}
                  style={[
                    styles.qaTile,
                    {
                      width: QA_TILE_W,
                      backgroundColor: colors.card,
                      borderColor: colors.cardBorder,
                    },
                  ]}
                >
                  <View style={[styles.qaIconBox, { backgroundColor: qa.bg }]}>
                    <Icon size={20} color={qa.color} strokeWidth={2.1} />
                  </View>
                  <Text style={[styles.qaLabel, { color: colors.text }]} numberOfLines={1}>
                    {qa.label}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        </Animated.View>

        {/* ── Connected Vertical Timeline for Recent Activity ── */}
        {activities.length > 0 && (
          <Animated.View entering={FadeInDown.delay(340).duration(450)}>
            <SectionHeader
              title="RECENT ACTIVITY"
              actionLabel="See All"
              onAction={() => router.push('/(screens)/notifications')}
            />
            <View style={styles.timelineWrap}>
              <SurfaceCard style={styles.timelineCard}>
                {activities.slice(0, 5).map((act: any, i: number, arr: any[]) => {
                  const isPayment = act.type === 'payment';
                  const isComplaint = act.type === 'complaint';
                  const IconComp = isPayment ? ReceiptText : isComplaint ? AlertCircle : Sparkles;
                  const iconColor = isPayment ? colors.success : isComplaint ? '#C2410C' : colors.primary;
                  const iconBg = isPayment ? colors.successBg : isComplaint ? '#FFF7ED' : colors.primaryLight;
                  const tagLabel = isPayment ? 'PAYMENT' : isComplaint ? 'ISSUE' : 'NOTICE';
                  const isPositive =
                    act.status === 'RESOLVED' || act.status === 'PAID' || act.status === 'SUCCESS';
                  const isLast = i === arr.length - 1;

                  return (
                    <View key={i} style={styles.timelineRow}>
                      <View style={styles.timelineTrackCol}>
                        <View style={[styles.timelineNode, { backgroundColor: iconBg, borderColor: colors.card }]}>
                          <IconComp size={15} color={iconColor} strokeWidth={2.2} />
                        </View>
                        {!isLast && (
                          <View style={[styles.timelineLine, { backgroundColor: colors.cardBorder }]} />
                        )}
                      </View>

                      <View
                        style={[
                          styles.timelineContent,
                          !isLast && {
                            borderBottomWidth: 1,
                            borderBottomColor: colors.separator,
                            paddingBottom: 14,
                            marginBottom: 14,
                          },
                        ]}
                      >
                        <View style={styles.timelineMetaTop}>
                          <Text style={[styles.timelineTag, { color: iconColor }]}>{tagLabel}</Text>
                          <Text style={[styles.timelineDate, { color: colors.textMuted }]}>
                            {new Date(act.created_at).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </Text>
                        </View>
                        <Text style={[styles.actTitle, { color: colors.text }]} numberOfLines={1}>
                          {act.title || `Payment · ₹${act.amount || 0}`}
                        </Text>
                        {act.status ? (
                          <View style={{ marginTop: 6 }}>
                            <StatusPill
                              label={act.status}
                              color={isPositive ? colors.success : colors.warning}
                              bg={isPositive ? colors.successBg : colors.warningBg}
                              dot
                            />
                          </View>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </SurfaceCard>
            </View>
          </Animated.View>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 24 },
  hero: {
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginBottom: 4,
  },
  heroName: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  scrollerRow: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 10,
  },
  scrollerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
    borderWidth: 1,
  },
  scrollerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  scrollerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  loadingRow: {
    paddingVertical: 56,
    alignItems: 'center',
  },
  asymSection: {
    paddingHorizontal: 20,
    marginTop: 18,
    gap: 12,
  },
  asymRow: {
    flexDirection: 'row',
    gap: 12,
  },
  asymLeft: {
    flex: 1.38,
  },
  asymRight: {
    flex: 1,
    gap: 12,
  },
  ledgerBento: {
    flex: 1,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    justifyContent: 'space-between',
    overflow: 'hidden',
    minHeight: 224,
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 22,
    elevation: 3,
  },
  ledgerOrb: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(59, 73, 223, 0.06)',
    top: -45,
    right: -35,
  },
  ledgerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ledgerIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ledgerBody: {
    gap: 4,
    marginVertical: 14,
  },
  ledgerEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  ledgerAmount: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  ledgerSub: {
    fontSize: 12,
    fontWeight: '500',
  },
  ledgerFooter: {
    gap: 8,
  },
  ledgerRateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ledgerRateLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  ledgerRateVal: {
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    height: 5,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 99,
  },
  compactBento: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
    gap: 6,
  },
  compactTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactVal: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  compactLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  secondaryBentoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  halfBento: {
    flex: 1,
    padding: 16,
    gap: 10,
  },
  halfBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  halfBottom: {
    gap: 2,
  },
  halfVal: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  featuredActionsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  featuredCard: {
    flex: 1,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    gap: 5,
  },
  featuredTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  featuredIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  featuredSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  qaGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 20,
  },
  qaTile: {
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 9,
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.03,
    shadowRadius: 14,
    elevation: 1,
  },
  qaIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qaLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  timelineWrap: {
    paddingHorizontal: 20,
  },
  timelineCard: {
    padding: 18,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineTrackCol: {
    alignItems: 'center',
    width: 34,
  },
  timelineNode: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  timelineLine: {
    width: 1.5,
    flex: 1,
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
  },
  timelineMetaTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  timelineTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  timelineDate: {
    fontSize: 11,
    fontWeight: '600',
  },
  actTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
