import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { meetingAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import {
  PageHeader,
  SurfaceCard,
  StatusPill,
  EmptyState,
} from '../../components/EditorialUI';
import {
  CalendarClock,
  MapPin,
  FileText,
  CheckCircle2,
  XCircle,
  Radio,
} from 'lucide-react-native';

const STATUS_CONFIG: Record<string, { bg: string; color: string; icon: any }> = {
  SCHEDULED: { bg: '#F0F9FF', color: '#0284C7', icon: CalendarClock },
  ONGOING: { bg: '#ECFDF5', color: '#059669', icon: Radio },
  COMPLETED: { bg: '#F1F5F9', color: '#475569', icon: CheckCircle2 },
  CANCELLED: { bg: '#FFF1F2', color: '#E11D48', icon: XCircle },
};

export default function MeetingsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['meetings'],
    queryFn: () => meetingAPI.getAll().then((r) => r.data),
  });

  const meetings: any[] = data?.meetings || [];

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
          eyebrow="GOVERNANCE"
          title="Meetings & Polls"
          subtitle={`${meetings.length} meeting${meetings.length !== 1 ? 's' : ''} scheduled`}
        />

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : meetings.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No meetings scheduled"
            subtitle="Upcoming AGM, committee meetings, and society polls will appear here."
          />
        ) : (
          <View style={styles.list}>
            {meetings.map((m: any, i: number) => {
              const cfg = STATUS_CONFIG[m.status] || STATUS_CONFIG.SCHEDULED;
              const Icon = cfg.icon;
              return (
                <Animated.View key={m.id} entering={FadeInDown.delay(i * 50).duration(400)}>
                  <SurfaceCard style={styles.card}>
                    <View style={styles.cardHeader}>
                      <View style={[styles.statusIcon, { backgroundColor: cfg.bg }]}>
                        <Icon size={20} color={cfg.color} strokeWidth={2.2} />
                      </View>
                      <View style={styles.cardInfo}>
                        <Text style={[styles.meetingTitle, { color: colors.text }]}>{m.title}</Text>
                        <StatusPill label={m.status || 'SCHEDULED'} color={cfg.color} bg={cfg.bg} dot />
                      </View>
                    </View>

                    {m.description ? (
                      <Text style={[styles.meetingDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                        {m.description}
                      </Text>
                    ) : null}

                    <View style={[styles.meetingMeta, { borderTopColor: colors.separator }]}>
                      {m.meeting_date ? (
                        <View style={styles.metaItem}>
                          <CalendarClock size={14} color={colors.textMuted} />
                          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                            {new Date(m.meeting_date).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </Text>
                        </View>
                      ) : null}
                      {m.location ? (
                        <View style={styles.metaItem}>
                          <MapPin size={14} color={colors.textMuted} />
                          <Text style={[styles.metaText, { color: colors.textSecondary }]}>{m.location}</Text>
                        </View>
                      ) : null}
                      {m.agenda ? (
                        <View style={styles.metaItem}>
                          <FileText size={14} color={colors.textMuted} />
                          <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
                            {m.agenda}
                          </Text>
                        </View>
                      ) : null}
                    </View>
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
  card: { marginHorizontal: 20, marginBottom: 12, gap: 12 },
  cardHeader: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  statusIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 6 },
  meetingTitle: { fontSize: 16, fontWeight: '700', lineHeight: 22, letterSpacing: -0.2 },
  meetingDesc: { fontSize: 13, lineHeight: 20 },
  meetingMeta: { gap: 7, paddingTop: 10, borderTopWidth: 1 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText: { fontSize: 13, fontWeight: '500', flex: 1 },
});
