import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Modal, Dimensions, StatusBar
} from 'react-native';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { billingAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import {
  ReceiptText, WalletCards, CheckCircle2, AlertTriangle,
  Banknote, X, CalendarClock, ChevronRight, PieChart
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

const STATUS: Record<string, { color: string; bg: string; icon: any; label: string }> = {
  PENDING: { color: '#F97316', bg: '#FFF7ED', icon: CalendarClock, label: 'Pending' },
  PAID:    { color: '#10B981', bg: '#ECFDF5', icon: CheckCircle2,  label: 'Paid'    },
  OVERDUE: { color: '#EF4444', bg: '#FEF2F2', icon: AlertTriangle, label: 'Overdue' },
  PARTIAL: { color: '#3B82F6', bg: '#EFF6FF', icon: PieChart,      label: 'Partial' },
};
const FILTERS = ['ALL', 'PENDING', 'PAID', 'OVERDUE', 'PARTIAL'];

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

function BillCard({ bill, colors, onPress }: any) {
  const cfg = STATUS[bill.status] || STATUS.PENDING;
  const Icon = cfg.icon;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}
      style={[bs.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <View style={bs.cardContent}>
        <View style={bs.cardRow}>
          <View style={bs.titleContainer}>
            <View style={[bs.iconBox, { backgroundColor: cfg.bg }]}>
              <Icon size={18} color={cfg.color} strokeWidth={2.5} />
            </View>
            <View>
              <Text style={[bs.billType, { color: colors.text }]} numberOfLines={1}>
                {bill.bill_type?.replace(/_/g, ' ') || 'Maintenance Bill'}
              </Text>
              <Text style={[bs.billPeriod, { color: colors.textMuted }]}>
                {bill.billing_period || new Date(bill.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </Text>
            </View>
          </View>
          <View style={[bs.statusPill, { backgroundColor: cfg.bg }]}>
            <Text style={[bs.statusText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </View>
        
        <View style={[bs.divider, { backgroundColor: colors.separator }]} />

        <View style={bs.amountsRow}>
          <View>
            <Text style={[bs.amountLabel, { color: colors.textMuted }]}>Amount Due</Text>
            <Text style={[bs.amount, { color: bill.status === 'OVERDUE' ? '#EF4444' : colors.text }]}>
              {fmt(bill.amount)}
            </Text>
          </View>
          {bill.amount_paid > 0 && (
            <View style={bs.paidBlock}>
              <Text style={[bs.amountLabel, { color: colors.textMuted }]}>Paid</Text>
              <Text style={[bs.amountPaid, { color: '#10B981' }]}>{fmt(bill.amount_paid)}</Text>
            </View>
          )}
          <View style={bs.dueBlock}>
            <Text style={[bs.amountLabel, { color: colors.textMuted }]}>Due Date</Text>
            <Text style={[bs.dueDate, { color: colors.textSecondary }]}>
              {bill.due_date ? new Date(bill.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'N/A'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function BillingScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState<any>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['billing'],
    queryFn: () => billingAPI.getAll().then(r => r.data),
  });
  const { data: summary } = useQuery({
    queryKey: ['billing-summary'],
    queryFn: () => billingAPI.getSummary().then(r => r.data?.summary),
  });

  const bills: any[] = data?.bills || [];
  const filtered = filter === 'ALL' ? bills : bills.filter((b: any) => b.status === filter);

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={s.scroll}
      >
        {/* Hero */}
        <Animated.View entering={FadeInDown.delay(0).duration(500)}>
          <LinearGradient colors={['#059669','#10B981','#06B6D4']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
            <View style={s.heroBlob1} />
            <View style={s.heroBlob2} />
            
            <View style={s.heroContent}>
              <View style={s.heroIconBox}>
                <WalletCards size={24} color="#FFF" strokeWidth={2} />
              </View>
              <View>
                <Text style={s.heroTitle}>Billing & Payments</Text>
                <Text style={s.heroSub}>Track your society bills</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Summary Cards */}
        {summary && (
          <Animated.View entering={FadeInDown.delay(80).duration(500)}>
            <View style={s.summaryRow}>
              {[
                { label: 'Total Billed', val: fmt(summary.total_billed),    color: colors.text,   icon: ReceiptText, bg: '#F8FAFC', iconColor: '#64748B' },
                { label: 'Collected',    val: fmt(summary.total_collected), color: '#10B981',     icon: CheckCircle2, bg: '#ECFDF5', iconColor: '#10B981' },
                { label: 'Outstanding',  val: fmt(summary.outstanding),     color: '#EF4444',     icon: AlertTriangle, bg: '#FEF2F2', iconColor: '#EF4444' },
              ].map((item, i) => (
                <View key={i} style={[s.summaryCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                  <View style={[s.sumIconCircle, { backgroundColor: item.bg }]}>
                    <item.icon size={16} color={item.iconColor} strokeWidth={2.5} />
                  </View>
                  <View style={s.sumContent}>
                    <Text style={[s.summaryVal, { color: item.color }]} numberOfLines={1} adjustsFontSizeToFit>{item.val}</Text>
                    <Text style={[s.summaryLabel, { color: colors.textMuted }]}>{item.label}</Text>
                  </View>
                </View>
              ))}
            </View>
            
            <View style={[s.progressCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <View style={s.progressCardRow}>
                <Text style={[s.progressTitle, { color: colors.text }]}>Collection Rate</Text>
                <Text style={[s.progressPct, { color: '#10B981' }]}>{summary.collection_rate || 0}%</Text>
              </View>
              <View style={[s.progressTrack, { backgroundColor: colors.background }]}>
                <LinearGradient colors={['#34D399','#059669']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[s.progressFill, { width: `${Math.min(summary.collection_rate || 0, 100)}%` }]} />
              </View>
            </View>
          </Animated.View>
        )}

        {/* Filter Pills */}
        <Animated.View entering={FadeInDown.delay(150).duration(500)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
            {FILTERS.map((f) => {
              const isActive = filter === f;
              return (
                <TouchableOpacity
                  key={f}
                  onPress={() => { setFilter(f); Haptics.selectionAsync(); }}
                  style={[s.filterPill, {
                    backgroundColor: isActive ? colors.primary : colors.card,
                    borderColor: isActive ? colors.primary : colors.cardBorder,
                  }]}
                >
                  <Text style={[s.filterText, { color: isActive ? '#fff' : colors.textSecondary }]}>
                    {f === 'ALL' ? 'All Bills' : STATUS[f]?.label || f}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Bills */}
        {isLoading ? (
          <View style={s.center}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : filtered.length === 0 ? (
          <View style={s.center}>
            <Banknote size={48} color="#CBD5E1" strokeWidth={1.5} />
            <Text style={[s.emptyText, { color: colors.textMuted }]}>No bills found</Text>
          </View>
        ) : (
          filtered.map((bill: any, i: number) => (
            <Animated.View key={bill.id} entering={FadeInDown.delay(180 + i * 40).duration(400)}>
              <BillCard bill={bill} colors={colors} onPress={() => setSelected(bill)} />
            </Animated.View>
          ))
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal visible={!!selected} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelected(null)}>
        <View style={[s.modal, { backgroundColor: colors.background }]}>
          <View style={s.modalHandle} />
          <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
            <Text style={[s.modalTitle, { color: colors.text }]}>Bill Details</Text>
            <TouchableOpacity onPress={() => setSelected(null)} style={s.closeBtn}>
              <X size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          {selected && (
            <ScrollView contentContainerStyle={s.modalBody}>
              <View style={[s.modalHeaderCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <View style={[s.modalHeaderIcon, { backgroundColor: STATUS[selected.status]?.bg || '#F1F5F9' }]}>
                  {STATUS[selected.status] ? (
                    <View>
                      {selected.status === 'PAID' ? <CheckCircle2 size={24} color="#10B981" /> :
                       selected.status === 'OVERDUE' ? <AlertTriangle size={24} color="#EF4444" /> :
                       <CalendarClock size={24} color="#F97316" />}
                    </View>
                  ) : <ReceiptText size={24} color="#64748B" />}
                </View>
                <Text style={[s.modalAmount, { color: colors.text }]}>{fmt(selected.amount)}</Text>
                <View style={[s.modalStatusPill, { backgroundColor: STATUS[selected.status]?.bg || '#F1F5F9' }]}>
                  <Text style={[s.modalStatusText, { color: STATUS[selected.status]?.color || '#475569' }]}>
                    {STATUS[selected.status]?.label || selected.status}
                  </Text>
                </View>
              </View>

              <View style={[s.detailsCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                {[
                  { label: 'Bill Type',       value: selected.bill_type?.replace(/_/g, ' ') },
                  { label: 'Amount Paid',     value: fmt(selected.amount_paid) },
                  { label: 'Due Date',        value: selected.due_date ? new Date(selected.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A' },
                  { label: 'Billing Period',  value: selected.billing_period || 'N/A' },
                  { label: 'Created',         value: new Date(selected.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
                ].map((item, i, arr) => (
                  <View key={i} style={[s.detailRow, { borderBottomColor: colors.separator, borderBottomWidth: i === arr.length - 1 ? 0 : 1 }]}>
                    <Text style={[s.detailLabel, { color: colors.textMuted }]}>{item.label}</Text>
                    <Text style={[s.detailValue, { color: colors.text }]}>{item.value}</Text>
                  </View>
                ))}
              </View>

              {selected.notes && (
                <View style={[s.notesBox, { backgroundColor: colors.surfaceSecondary, borderColor: colors.cardBorder }]}>
                  <Text style={[s.notesTitle, { color: colors.textSecondary }]}>Notes</Text>
                  <Text style={[s.notesText, { color: colors.text }]}>{selected.notes}</Text>
                </View>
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
  scroll: { paddingBottom: 32 },
  hero: { 
    paddingTop: 60, // status bar
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden' 
  },
  heroBlob1: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.08)', top: -80, right: -40 },
  heroBlob2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -40, left: -20 },
  heroContent: { flexDirection: 'row', alignItems: 'center', gap: 16, zIndex: 1 },
  heroIconBox: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  
  summaryRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginTop: 16 },
  summaryCard: { flex: 1, borderRadius: 20, padding: 14, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 2 },
  sumIconCircle: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  sumContent: { gap: 2 },
  summaryVal: { fontSize: 15, fontWeight: '800' },
  summaryLabel: { fontSize: 11, fontWeight: '500' },
  
  progressCard: { marginHorizontal: 16, marginTop: 12, borderRadius: 20, padding: 18, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 2 },
  progressCardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  progressTitle: { fontSize: 14, fontWeight: '700' },
  progressPct: { fontSize: 16, fontWeight: '800' },
  progressTrack: { height: 8, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  
  filterRow: { paddingHorizontal: 16, gap: 10, paddingVertical: 16 },
  filterPill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 99, borderWidth: 1 },
  filterText: { fontSize: 13, fontWeight: '600' },
  
  center: { paddingVertical: 80, alignItems: 'center', gap: 16 },
  emptyText: { fontSize: 15, fontWeight: '600' },
  
  modal: { flex: 1 },
  modalHandle: { width: 40, height: 5, backgroundColor: '#E2E8F0', borderRadius: 3, alignSelf: 'center', marginTop: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  closeBtn: { padding: 4 },
  modalBody: { padding: 16, gap: 16 },
  
  modalHeaderCard: { alignItems: 'center', padding: 24, borderRadius: 24, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.03, shadowRadius: 12, elevation: 2 },
  modalHeaderIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  modalAmount: { fontSize: 32, fontWeight: '800', letterSpacing: -1, marginBottom: 12 },
  modalStatusPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  modalStatusText: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },

  detailsCard: { borderRadius: 24, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.03, shadowRadius: 12, elevation: 2 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 16 },
  detailLabel: { fontSize: 14, fontWeight: '500' },
  detailValue: { fontSize: 14, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  notesBox: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 8 },
  notesTitle: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  notesText: { fontSize: 14, lineHeight: 22 },
});

const bs = StyleSheet.create({
  card: {
    marginHorizontal: 16, marginBottom: 12, borderRadius: 24, borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.04, shadowRadius: 16, elevation: 3,
  },
  cardContent: { padding: 18, gap: 14 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titleContainer: { flexDirection: 'row', gap: 12, flex: 1 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  billType: { fontSize: 16, fontWeight: '700', textTransform: 'capitalize', marginBottom: 2 },
  billPeriod: { fontSize: 13, fontWeight: '500' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  divider: { height: 1, width: '100%' },
  amountsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amountLabel: { fontSize: 11, marginBottom: 4, fontWeight: '500' },
  amount: { fontSize: 18, fontWeight: '800' },
  amountPaid: { fontSize: 16, fontWeight: '700' },
  paidBlock: { alignItems: 'center' },
  dueBlock: { alignItems: 'flex-end' },
  dueDate: { fontSize: 13, fontWeight: '600' },
});
