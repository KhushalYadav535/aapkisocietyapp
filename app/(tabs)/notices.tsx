import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Modal, StatusBar,
} from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { noticeAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import { Bell } from 'lucide-react-native';

const UCFG: Record<string, { grad: [string,string]; label: string; dot: string; bg: string; text: string }> = {
  URGENT:    { grad: ['#EF4444','#DC2626'], label: 'Urgent',    dot: '#EF4444', bg: '#FEF2F2', text: '#B91C1C' },
  IMPORTANT: { grad: ['#F59E0B','#D97706'], label: 'Important', dot: '#F59E0B', bg: '#FFFBEB', text: '#92400E' },
  NORMAL:    { grad: ['#5B4FE9','#8B5CF6'], label: 'Normal',    dot: '#5B4FE9', bg: '#EEF2FF', text: '#4338CA' },
};

export default function NoticesScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [selected, setSelected] = useState<any>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['notices'],
    queryFn: () => noticeAPI.getAll().then(r => r.data),
  });

  const readMutation = useMutation({
    mutationFn: (id: string) => noticeAPI.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notices'] }),
  });

  const notices: any[] = data?.notices || [];

  const handleOpen = (n: any) => {
    setSelected(n);
    if (!n.is_read) readMutation.mutate(n.id);
  };

  const counts = {
    URGENT:    notices.filter((n: any) => n.urgency_level === 'URGENT').length,
    IMPORTANT: notices.filter((n: any) => n.urgency_level === 'IMPORTANT').length,
    NORMAL:    notices.filter((n: any) => n.urgency_level === 'NORMAL' || !n.urgency_level).length,
  };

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
          <LinearGradient colors={['#4338CA','#7C3AED']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
            <View style={s.heroBlob1} />
            <View style={s.heroBlob2} />
            <View style={s.heroContent}>
              <View style={s.heroIconBox}>
                <Bell size={24} color="#FFF" strokeWidth={2} />
              </View>
              <View>
                <Text style={s.heroTitle}>Society Notices</Text>
                <Text style={s.heroSub}>{notices.length} notice{notices.length !== 1 ? 's' : ''} posted</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Stats Row */}
        <Animated.View entering={FadeInDown.delay(80).duration(500)}>
          <View style={s.statsRow}>
            {(['URGENT','IMPORTANT','NORMAL'] as const).map((key) => {
              const cfg = UCFG[key];
              return (
                <View key={key} style={[s.statCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                  <LinearGradient colors={cfg.grad} style={s.statDot} />
                  <Text style={[s.statCount, { color: colors.text }]}>{counts[key]}</Text>
                  <Text style={[s.statLabel, { color: colors.textMuted }]}>{cfg.label}</Text>
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* List */}
        {isLoading ? (
          <View style={s.center}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : notices.length === 0 ? (
          <View style={s.center}>
            <Text style={s.emptyIcon}>◉</Text>
            <Text style={[s.emptyText, { color: colors.textMuted }]}>No notices posted yet</Text>
          </View>
        ) : (
          notices.map((n: any, i: number) => {
            const cfg = UCFG[n.urgency_level] || UCFG.NORMAL;
            return (
              <Animated.View key={n.id} entering={FadeInDown.delay(120 + i * 50).duration(400)}>
                <TouchableOpacity
                  onPress={() => handleOpen(n)}
                  activeOpacity={0.8}
                  style={[s.card, {
                    backgroundColor: colors.card,
                    borderColor: n.is_read ? colors.cardBorder : cfg.dot + '40',
                    borderWidth: n.is_read ? 1 : 1.5,
                  }]}
                >
                  <View style={s.cardLeft}>
                    <LinearGradient colors={cfg.grad} style={s.urgencyBar} />
                  </View>
                  <View style={s.cardBody}>
                    <View style={s.cardTopRow}>
                      <View style={[s.urgencyChip, { backgroundColor: cfg.bg }]}>
                        <Text style={[s.urgencyChipText, { color: cfg.text }]}>{cfg.label}</Text>
                      </View>
                      {!n.is_read && <View style={[s.unreadBadge, { backgroundColor: colors.primary }]}><Text style={s.unreadText}>NEW</Text></View>}
                    </View>
                    <Text style={[s.cardTitle, { color: colors.text }]} numberOfLines={2}>{n.title}</Text>
                    <Text style={[s.cardPreview, { color: colors.textSecondary }]} numberOfLines={2}>{n.content}</Text>
                    <Text style={[s.cardDate, { color: colors.textMuted }]}>
                      {new Date(n.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                  <Text style={[s.arrow, { color: colors.textMuted }]}>›</Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal visible={!!selected} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelected(null)}>
        <View style={[s.modal, { backgroundColor: colors.background }]}>
          <View style={s.modalHandle} />
          <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
            <Text style={[s.modalTitle, { color: colors.text }]}>Notice Details</Text>
            <TouchableOpacity onPress={() => setSelected(null)}>
              <LinearGradient colors={['#5B4FE9','#8B5CF6']} style={s.doneBtn}>
                <Text style={s.doneBtnText}>Done</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          {selected && (() => {
            const cfg = UCFG[selected.urgency_level] || UCFG.NORMAL;
            return (
              <ScrollView contentContainerStyle={s.modalBody}>
                <View style={[s.urgencyBanner, { backgroundColor: cfg.bg, borderColor: cfg.dot + '40' }]}>
                  <LinearGradient colors={cfg.grad} style={s.urgencyBannerDot} />
                  <Text style={[s.urgencyBannerText, { color: cfg.text }]}>{cfg.label} Priority</Text>
                </View>
                <Text style={[s.detailTitle, { color: colors.text }]}>{selected.title}</Text>
                <Text style={[s.detailMeta, { color: colors.textMuted }]}>
                  Posted {new Date(selected.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                </Text>
                {selected.valid_until && (
                  <Text style={[s.detailMeta, { color: colors.warning }]}>
                    Valid until {new Date(selected.valid_until).toLocaleDateString('en-IN')}
                  </Text>
                )}
                <View style={[s.divider, { backgroundColor: colors.cardBorder }]} />
                <Text style={[s.detailBody, { color: colors.text }]}>{selected.content}</Text>
              </ScrollView>
            );
          })()}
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
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 12, marginBottom: 4 },
  statCard: {
    flex: 1, borderRadius: 18, padding: 14, alignItems: 'center', gap: 6, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  statDot: { width: 28, height: 6, borderRadius: 3 },
  statCount: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 10, fontWeight: '600' },
  center: { paddingVertical: 60, alignItems: 'center', gap: 12 },
  emptyIcon: { fontSize: 48, color: '#94A3B8' },
  emptyText: { fontSize: 15, fontWeight: '600' },
  card: {
    marginHorizontal: 16, marginTop: 10, borderRadius: 20, overflow: 'hidden',
    flexDirection: 'row', alignItems: 'stretch',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2,
  },
  cardLeft: { width: 5 },
  urgencyBar: { flex: 1, borderTopLeftRadius: 20, borderBottomLeftRadius: 20 },
  cardBody: { flex: 1, padding: 14, gap: 6 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  urgencyChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  urgencyChipText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  unreadBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  unreadText: { fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  cardTitle: { fontSize: 15, fontWeight: '700', lineHeight: 22 },
  cardPreview: { fontSize: 13, lineHeight: 19 },
  cardDate: { fontSize: 11 },
  arrow: { paddingHorizontal: 14, alignSelf: 'center', fontSize: 22 },
  modal: { flex: 1 },
  modalHandle: { width: 36, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  doneBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 99 },
  doneBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  modalBody: { padding: 20, gap: 12 },
  urgencyBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1 },
  urgencyBannerDot: { width: 20, height: 20, borderRadius: 6 },
  urgencyBannerText: { fontSize: 13, fontWeight: '700' },
  detailTitle: { fontSize: 22, fontWeight: '800', lineHeight: 30, letterSpacing: -0.5 },
  detailMeta: { fontSize: 13 },
  divider: { height: 1 },
  detailBody: { fontSize: 16, lineHeight: 28 },
});
