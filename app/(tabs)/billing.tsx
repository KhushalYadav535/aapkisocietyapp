import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Modal,
  StatusBar,
} from 'react-native';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { billingAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors, Typography } from '../../constants/Colors';
import {
  PageHeader,
  SurfaceCard,
  StatusPill,
  EmptyState,
} from '../../components/EditorialUI';
import {
  ReceiptText,
  CheckCircle2,
  AlertTriangle,
  Banknote,
  X,
  CalendarClock,
  PieChart,
  ArrowUpRight,
  WalletCards,
} from 'lucide-react-native';

const STATUS: Record<string, { color: string; bg: string; icon: any; label: string }> = {
  PENDING: { color: '#D97706', bg: '#FFFBEB', icon: CalendarClock, label: 'Pending' },
  PAID: { color: '#059669', bg: '#ECFDF5', icon: CheckCircle2, label: 'Paid' },
  OVERDUE: { color: '#E11D48', bg: '#FFF1F2', icon: AlertTriangle, label: 'Overdue' },
  PARTIAL: { color: '#0284C7', bg: '#F0F9FF', icon: PieChart, label: 'Partial' },
};
const FILTERS = ['ALL', 'PENDING', 'PAID', 'OVERDUE', 'PARTIAL'];

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n || 0);

function BillCard({ bill, colors, onPress }: any) {
  const cfg = STATUS[bill.status] || STATUS.PENDING;
  const Icon = cfg.icon;
  const amt = bill.total_amount ?? bill.amount ?? 0;

  return (
    <SurfaceCard onPress={onPress} style={bs.card}>
      <View style={bs.cardTopRow}>
        <View style={bs.titleContainer}>
          <View style={[bs.iconBox, { backgroundColor: cfg.bg }]}>
            <Icon size={19} color={cfg.color} strokeWidth={2.2} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[bs.billType, { color: colors.text }]} numberOfLines={1}>
              {bill.bill_type?.replace(/_/g, ' ') || 'Maintenance Bill'}
            </Text>
            <Text style={[bs.billPeriod, { color: colors.textMuted }]}>
              {bill.billing_period ||
                new Date(bill.created_at).toLocaleDateString('en-IN', {
                  month: 'long',
                  year: 'numeric',
                })}
            </Text>
          </View>
        </View>

        <View style={bs.rightAmountCol}>
          <Text
            style={[
              bs.amount,
              Typography.tabular,
              { color: bill.status === 'OVERDUE' ? colors.error : colors.text },
            ]}
          >
            {fmt(amt)}
          </Text>
          <StatusPill label={cfg.label} color={cfg.color} bg={cfg.bg} dot />
        </View>
      </View>

      <View style={[bs.footerStrip, { borderTopColor: colors.separator }]}>
        <View style={bs.footerLeft}>
          <Text style={[bs.footerText, { color: colors.textMuted }]}>
            Due{' '}
            <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>
              {bill.due_date
                ? new Date(bill.due_date).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                  })
                : 'N/A'}
            </Text>
          </Text>
          {bill.amount_paid > 0 && (
            <Text style={[bs.footerText, { color: colors.success, fontWeight: '700' }]}>
              · Paid {fmt(bill.amount_paid)}
            </Text>
          )}
        </View>
        <View style={bs.tapHint}>
          <Text style={[bs.tapHintText, { color: colors.primary }]}>Receipt</Text>
          <ArrowUpRight size={13} color={colors.primary} strokeWidth={2.3} />
        </View>
      </View>
    </SurfaceCard>
  );
}

const bs = StyleSheet.create({
  card: { marginHorizontal: 20, marginBottom: 12, padding: 16, gap: 14 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  titleContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  billType: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  billPeriod: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  rightAmountCol: { alignItems: 'flex-end', gap: 5 },
  amount: { fontSize: 19, fontWeight: '800', letterSpacing: -0.5 },
  footerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 12, fontWeight: '500' },
  tapHint: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  tapHintText: { fontSize: 12, fontWeight: '700' },
});

export default function BillingScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const isDark = theme === 'dark';
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState<any>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['billing'],
    queryFn: () => billingAPI.getAll().then((r) => r.data),
  });
  const { data: summary } = useQuery({
    queryKey: ['billing-summary'],
    queryFn: () => billingAPI.getSummary().then((r) => r.data?.summary),
  });

  const bills: any[] = data?.bills || [];
  const filtered = filter === 'ALL' ? bills : bills.filter((b: any) => b.status === filter);

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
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
        contentContainerStyle={s.scroll}
      >
        <PageHeader
          eyebrow="FINANCES & LEDGER"
          title="Billing & Payments"
          subtitle="Track society maintenance invoices & payment history"
        />

        {/* Pearlescent Statement Hero Card */}
        {summary && (
          <Animated.View entering={FadeInDown.delay(60).duration(450)} style={s.statementWrap}>
            <LinearGradient
              colors={isDark ? ['#111827', '#1E1B4B'] : ['#FFFFFF', '#F3F5FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[s.statementCard, { borderColor: isDark ? '#2E3650' : '#DFE4FA' }]}
            >
              <View style={s.statementTop}>
                <View style={s.statementBadgeRow}>
                  <View style={[s.statementIcon, { backgroundColor: colors.primaryLight }]}>
                    <WalletCards size={16} color={colors.primary} strokeWidth={2.2} />
                  </View>
                  <Text style={[s.statementEyebrow, { color: colors.primary }]}>
                    ACCOUNT STATEMENT
                  </Text>
                </View>
                <StatusPill
                  label={`${summary.collection_rate || 0}% Paid`}
                  color={colors.success}
                  bg={colors.successBg}
                />
              </View>

              <Text style={[s.statementLabel, { color: colors.textSecondary }]}>
                Total Outstanding Balance
              </Text>
              <Text style={[s.statementAmount, Typography.serif, Typography.tabular, { color: colors.text }]}>
                {fmt(summary.outstanding)}
              </Text>

              <View style={[s.progressTrack, { backgroundColor: isDark ? '#1E293B' : '#E5E9F7' }]}>
                <View
                  style={[
                    s.progressFill,
                    {
                      backgroundColor: colors.primary,
                      width: `${Math.min(summary.collection_rate || 0, 100)}%`,
                    },
                  ]}
                />
              </View>

              <View style={[s.statementGrid, { borderTopColor: isDark ? '#273046' : '#E5E9F7' }]}>
                <View style={s.statementCol}>
                  <Text style={[s.colLabel, { color: colors.textMuted }]}>Total Billed</Text>
                  <Text style={[s.colVal, Typography.tabular, { color: colors.text }]}>
                    {fmt(summary.total_billed)}
                  </Text>
                </View>
                <View style={s.statementCol}>
                  <Text style={[s.colLabel, { color: colors.textMuted }]}>Collected</Text>
                  <Text style={[s.colVal, Typography.tabular, { color: colors.success }]}>
                    {fmt(summary.total_collected)}
                  </Text>
                </View>
                <View style={[s.statementCol, { alignItems: 'flex-end' }]}>
                  <Text style={[s.colLabel, { color: colors.textMuted }]}>Invoices</Text>
                  <Text style={[s.colVal, Typography.tabular, { color: colors.text }]}>
                    {bills.length}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Filter Pills */}
        <Animated.View entering={FadeInDown.delay(110).duration(450)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
            {FILTERS.map((f) => {
              const isActive = filter === f;
              return (
                <TouchableOpacity
                  key={f}
                  onPress={() => {
                    setFilter(f);
                    Haptics.selectionAsync();
                  }}
                  style={[
                    s.filterPill,
                    {
                      backgroundColor: isActive ? colors.text : colors.surface,
                      borderColor: isActive ? colors.text : colors.cardBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      s.filterText,
                      { color: isActive ? colors.surface : colors.textSecondary },
                    ]}
                  >
                    {f === 'ALL' ? 'All Bills' : STATUS[f]?.label || f}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Bills List */}
        {isLoading ? (
          <View style={s.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Banknote}
            title="No bills found"
            subtitle="Invoices matching your selected filter will appear here."
          />
        ) : (
          filtered.map((bill: any, i: number) => (
            <Animated.View key={bill.id} entering={FadeInDown.delay(140 + i * 35).duration(400)}>
              <BillCard bill={bill} colors={colors} onPress={() => setSelected(bill)} />
            </Animated.View>
          ))
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal
        visible={!!selected}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelected(null)}
      >
        <View style={[s.modal, { backgroundColor: colors.background }]}>
          <View style={[s.modalHandle, { backgroundColor: colors.cardBorder }]} />
          <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
            <Text style={[s.modalTitle, { color: colors.text }]}>Invoice Receipt</Text>
            <TouchableOpacity onPress={() => setSelected(null)} style={s.closeBtn}>
              <X size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {selected && (
            <ScrollView contentContainerStyle={s.modalBody}>
              <SurfaceCard style={s.modalHeaderCard}>
                <View
                  style={[
                    s.modalHeaderIcon,
                    { backgroundColor: STATUS[selected.status]?.bg || colors.surfaceSecondary },
                  ]}
                >
                  {selected.status === 'PAID' ? (
                    <CheckCircle2 size={24} color={colors.success} />
                  ) : selected.status === 'OVERDUE' ? (
                    <AlertTriangle size={24} color={colors.error} />
                  ) : (
                    <CalendarClock size={24} color={colors.warning} />
                  )}
                </View>
                <Text style={[s.modalAmount, Typography.tabular, { color: colors.text }]}>
                  {fmt(selected.total_amount ?? selected.amount)}
                </Text>
                <StatusPill
                  label={STATUS[selected.status]?.label || selected.status}
                  color={STATUS[selected.status]?.color || colors.textSecondary}
                  bg={STATUS[selected.status]?.bg || colors.surfaceSecondary}
                  dot
                />
              </SurfaceCard>

              <SurfaceCard noPadding>
                {[
                  { label: 'Bill Number', value: selected.bill_number || '—' },
                  { label: 'Bill Type', value: selected.bill_type?.replace(/_/g, ' ') || 'Maintenance' },
                  { label: 'Amount Paid', value: fmt(selected.amount_paid ?? selected.paid_amount ?? 0) },
                  {
                    label: 'Due Date',
                    value: selected.due_date
                      ? new Date(selected.due_date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : 'N/A',
                  },
                  { label: 'Billing Period', value: selected.billing_period || 'N/A' },
                  {
                    label: 'Issued On',
                    value: new Date(selected.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    }),
                  },
                ].map((item, i, arr) => (
                  <View
                    key={i}
                    style={[
                      s.detailRow,
                      {
                        borderBottomColor: colors.separator,
                        borderBottomWidth: i === arr.length - 1 ? 0 : 1,
                      },
                    ]}
                  >
                    <Text style={[s.detailLabel, { color: colors.textMuted }]}>{item.label}</Text>
                    <Text style={[s.detailValue, { color: colors.text }]}>{item.value}</Text>
                  </View>
                ))}
              </SurfaceCard>

              {selected.notes && (
                <SurfaceCard>
                  <Text style={[s.notesTitle, { color: colors.textMuted }]}>NOTES</Text>
                  <Text style={[s.notesText, { color: colors.text }]}>{selected.notes}</Text>
                </SurfaceCard>
              )}
              <View style={{ height: 40 }} />
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 115 },
  statementWrap: { paddingHorizontal: 20, marginTop: 18 },
  statementCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.07,
    shadowRadius: 22,
    elevation: 3,
  },
  statementTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statementBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statementIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statementEyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.3 },
  statementLabel: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  statementAmount: { fontSize: 34, fontWeight: '800', letterSpacing: -1, marginBottom: 14 },
  progressTrack: { height: 6, borderRadius: 99, overflow: 'hidden', marginBottom: 16 },
  progressFill: { height: '100%', borderRadius: 99 },
  statementGrid: { flexDirection: 'row', paddingTop: 14, borderTopWidth: 1 },
  statementCol: { flex: 1, gap: 3 },
  colLabel: { fontSize: 11, fontWeight: '600' },
  colVal: { fontSize: 15, fontWeight: '800', letterSpacing: -0.3 },
  filterRow: { paddingHorizontal: 20, gap: 8, paddingVertical: 16 },
  filterPill: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99, borderWidth: 1 },
  filterText: { fontSize: 13, fontWeight: '700' },
  center: { paddingVertical: 70, alignItems: 'center' },
  modal: { flex: 1 },
  modalHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  closeBtn: { padding: 4 },
  modalBody: { padding: 20, gap: 14 },
  modalHeaderCard: { alignItems: 'center', paddingVertical: 24, gap: 10 },
  modalHeaderIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  modalAmount: { fontSize: 34, fontWeight: '800', letterSpacing: -1 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14 },
  detailLabel: { fontSize: 13, fontWeight: '500' },
  detailValue: { fontSize: 14, fontWeight: '700' },
  notesTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 6 },
  notesText: { fontSize: 14, lineHeight: 20 },
});
