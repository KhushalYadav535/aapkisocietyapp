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
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { noticeAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors, Typography } from '../../constants/Colors';
import {
  PageHeader,
  SurfaceCard,
  StatusPill,
  EmptyState,
} from '../../components/EditorialUI';
import { Bell, ArrowUpRight, X } from 'lucide-react-native';

const UCFG: Record<string, { label: string; color: string; bg: string }> = {
  URGENT: { label: 'Urgent', color: '#E11D48', bg: '#FFF1F2' },
  IMPORTANT: { label: 'Important', color: '#D97706', bg: '#FFFBEB' },
  NORMAL: { label: 'Normal', color: '#4F46E5', bg: '#EEF2FF' },
};

export default function NoticesScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();
  const [selected, setSelected] = useState<any>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['notices'],
    queryFn: () => noticeAPI.getAll().then((r) => r.data),
  });

  const readMutation = useMutation({
    mutationFn: (id: string) => noticeAPI.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notices'] }),
  });

  const notices: any[] = data?.notices || [];

  const handleOpen = (n: any) => {
    Haptics.selectionAsync();
    setSelected(n);
    if (!n.is_read) readMutation.mutate(n.id);
  };

  const counts = {
    URGENT: notices.filter((n: any) => n.urgency_level === 'URGENT').length,
    IMPORTANT: notices.filter((n: any) => n.urgency_level === 'IMPORTANT').length,
    NORMAL: notices.filter((n: any) => n.urgency_level === 'NORMAL' || !n.urgency_level).length,
  };

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />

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
          eyebrow="COMMUNITY BOARD"
          title="Society Notices"
          subtitle={`${notices.length} official circular${notices.length !== 1 ? 's' : ''} published`}
        />

        {/* Stats Row */}
        <Animated.View entering={FadeInDown.delay(60).duration(450)}>
          <View style={s.statsRow}>
            {(['URGENT', 'IMPORTANT', 'NORMAL'] as const).map((key) => {
              const cfg = UCFG[key];
              return (
                <SurfaceCard key={key} style={s.statCard}>
                  <View style={[s.statDot, { backgroundColor: cfg.color }]} />
                  <Text style={[s.statCount, Typography.tabular, { color: colors.text }]}>
                    {counts[key]}
                  </Text>
                  <Text style={[s.statLabel, { color: colors.textMuted }]}>{cfg.label}</Text>
                </SurfaceCard>
              );
            })}
          </View>
        </Animated.View>

        {/* List */}
        {isLoading ? (
          <View style={s.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : notices.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notices posted yet"
            subtitle="Official circulars and announcements from your society will appear here."
          />
        ) : (
          notices.map((n: any, i: number) => {
            const cfg = UCFG[n.urgency_level] || UCFG.NORMAL;
            return (
              <Animated.View key={n.id} entering={FadeInDown.delay(100 + i * 40).duration(400)}>
                <SurfaceCard
                  noPadding
                  onPress={() => handleOpen(n)}
                  style={[
                    s.card,
                    !n.is_read ? { borderColor: cfg.color + '45' } : undefined,
                  ]}
                >
                  <View style={[s.urgencyBar, { backgroundColor: cfg.color }]} />
                  <View style={s.cardBody}>
                    <View style={s.cardTopRow}>
                      <StatusPill label={cfg.label} color={cfg.color} bg={cfg.bg} dot />
                      {!n.is_read && (
                        <StatusPill label="NEW" color="#FFFFFF" bg={colors.primary} />
                      )}
                      <Text style={[s.cardDate, { color: colors.textMuted, marginLeft: 'auto' }]}>
                        {new Date(n.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </Text>
                    </View>
                    <Text style={[s.cardTitle, Typography.serif, { color: colors.text }]} numberOfLines={2}>
                      {n.title}
                    </Text>
                    <Text style={[s.cardPreview, { color: colors.textSecondary }]} numberOfLines={2}>
                      {n.content}
                    </Text>
                    <View style={[s.readFooter, { borderTopColor: colors.separator }]}>
                      <Text style={[s.readMoreText, { color: colors.primary }]}>Read circular</Text>
                      <ArrowUpRight size={14} color={colors.primary} strokeWidth={2.3} />
                    </View>
                  </View>
                </SurfaceCard>
              </Animated.View>
            );
          })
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
            <Text style={[s.modalTitle, { color: colors.text }]}>Official Circular</Text>
            <TouchableOpacity onPress={() => setSelected(null)}>
              <X size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {selected && (() => {
            const cfg = UCFG[selected.urgency_level] || UCFG.NORMAL;
            return (
              <ScrollView contentContainerStyle={s.modalBody}>
                <StatusPill label={`${cfg.label} Priority`} color={cfg.color} bg={cfg.bg} dot />
                <Text style={[s.detailTitle, { color: colors.text }]}>{selected.title}</Text>
                <Text style={[s.detailMeta, { color: colors.textMuted }]}>
                  Posted{' '}
                  {new Date(selected.created_at).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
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
  scroll: { paddingBottom: 115 },
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 18, marginBottom: 14 },
  statCard: { flex: 1, padding: 14, alignItems: 'center', gap: 6 },
  statDot: { width: 24, height: 4, borderRadius: 2 },
  statCount: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  statLabel: { fontSize: 11, fontWeight: '600' },
  center: { paddingVertical: 60, alignItems: 'center' },
  card: { marginHorizontal: 20, marginBottom: 12, flexDirection: 'row', overflow: 'hidden' },
  urgencyBar: { width: 4 },
  cardBody: { flex: 1, padding: 16, gap: 8 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', lineHeight: 22, letterSpacing: -0.3 },
  cardPreview: { fontSize: 13, lineHeight: 19 },
  cardDate: { fontSize: 11, fontWeight: '600' },
  readFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 2,
    borderTopWidth: 1,
  },
  readMoreText: { fontSize: 12, fontWeight: '700' },
  modal: { flex: 1 },
  modalHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  modalBody: { padding: 20, gap: 14 },
  detailTitle: { fontSize: 24, fontWeight: '800', lineHeight: 30, letterSpacing: -0.7 },
  detailMeta: { fontSize: 13, fontWeight: '500' },
  divider: { height: 1 },
  detailBody: { fontSize: 15, lineHeight: 25 },
});
