import {
  View, Text, ScrollView, StyleSheet,
  RefreshControl, ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { meetingAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

export default function MeetingsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['meetings'],
    queryFn: () => meetingAPI.getAll().then(r => r.data),
  });

  const meetings: any[] = data?.meetings || [];

  const STATUS_CONFIG: Record<string, { bg: string; text: string; emoji: string }> = {
    SCHEDULED: { bg: '#eff6ff', text: '#1d4ed8', emoji: '📅' },
    ONGOING: { bg: '#ecfdf5', text: '#065f46', emoji: '🟢' },
    COMPLETED: { bg: '#f8fafc', text: '#475569', emoji: '✅' },
    CANCELLED: { bg: '#fef2f2', text: '#b91c1c', emoji: '❌' },
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient colors={['#ec4899', '#db2777']} style={styles.header}>
          <Text style={styles.headerTitle}>🗳️ Meetings & Polls</Text>
          <Text style={styles.headerSub}>{meetings.length} meeting{meetings.length !== 1 ? 's' : ''} scheduled</Text>
        </LinearGradient>

        {isLoading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : meetings.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>🗳️</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No meetings scheduled</Text>
          </View>
        ) : (
          meetings.map((m: any, i: number) => {
            const cfg = STATUS_CONFIG[m.status] || STATUS_CONFIG.SCHEDULED;
            return (
              <Animated.View key={m.id} entering={FadeInDown.delay(i * 60).duration(400)}>
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.statusIcon, { backgroundColor: cfg.bg }]}>
                      <Text style={styles.statusEmoji}>{cfg.emoji}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={[styles.meetingTitle, { color: colors.text }]}>{m.title}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                        <Text style={[styles.statusText, { color: cfg.text }]}>{m.status}</Text>
                      </View>
                    </View>
                  </View>
                  {m.description && (
                    <Text style={[styles.meetingDesc, { color: colors.textSecondary }]} numberOfLines={2}>{m.description}</Text>
                  )}
                  <View style={styles.meetingMeta}>
                    {m.meeting_date && (
                      <View style={styles.metaItem}>
                        <Text style={styles.metaEmoji}>📅</Text>
                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                          {new Date(m.meeting_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </Text>
                      </View>
                    )}
                    {m.location && (
                      <View style={styles.metaItem}>
                        <Text style={styles.metaEmoji}>📍</Text>
                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>{m.location}</Text>
                      </View>
                    )}
                    {m.agenda && (
                      <View style={styles.metaItem}>
                        <Text style={styles.metaEmoji}>📋</Text>
                        <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>{m.agenda}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </Animated.View>
            );
          })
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
  cardHeader: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  statusIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  statusEmoji: { fontSize: 20 },
  cardInfo: { flex: 1, gap: 6 },
  meetingTitle: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '700' },
  meetingDesc: { fontSize: 13, lineHeight: 20 },
  meetingMeta: { gap: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaEmoji: { fontSize: 13 },
  metaText: { fontSize: 13 },
});
