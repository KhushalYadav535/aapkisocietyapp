import { View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { notificationAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

export default function NotificationsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationAPI.getAll().then(r => r.data),
  });

  const readMutation = useMutation({
    mutationFn: (id: string) => notificationAPI.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications: any[] = data?.notifications || [];

  const TYPE_CONFIG: Record<string, { emoji: string; bg: string; color: string }> = {
    BILLING: { emoji: '💳', bg: '#eff6ff', color: '#1d4ed8' },
    COMPLAINT: { emoji: '🚨', bg: '#fff7ed', color: '#c2410c' },
    NOTICE: { emoji: '📢', bg: '#eef2ff', color: '#4338ca' },
    VISITOR: { emoji: '👥', bg: '#f0fdf4', color: '#166534' },
    SOS: { emoji: '🆘', bg: '#fef2f2', color: '#b91c1c' },
    GENERAL: { emoji: '🔔', bg: '#fafafa', color: '#374151' },
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.header}>
          <Text style={styles.headerTitle}>🔔 Notifications</Text>
          <Text style={styles.headerSub}>
            {notifications.filter((n: any) => !n.is_read).length} unread notification{notifications.filter((n: any) => !n.is_read).length !== 1 ? 's' : ''}
          </Text>
        </LinearGradient>

        {isLoading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : notifications.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>🔔</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No notifications</Text>
            <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>You're all caught up!</Text>
          </View>
        ) : (
          notifications.map((n: any, i: number) => {
            const cfg = TYPE_CONFIG[n.type?.toUpperCase()] || TYPE_CONFIG.GENERAL;
            return (
              <Animated.View key={n.id} entering={FadeInDown.delay(i * 50).duration(400)}>
                <TouchableOpacity
                  onPress={() => { if (!n.is_read) readMutation.mutate(n.id); }}
                  activeOpacity={0.8}
                  style={[
                    styles.notifCard,
                    {
                      backgroundColor: n.is_read ? colors.card : colors.card,
                      borderColor: n.is_read ? colors.cardBorder : colors.primary + '33',
                      borderWidth: n.is_read ? 1 : 1.5,
                    },
                  ]}
                >
                  <View style={[styles.notifIcon, { backgroundColor: cfg.bg }]}>
                    <Text style={styles.notifEmoji}>{cfg.emoji}</Text>
                  </View>
                  <View style={styles.notifContent}>
                    <View style={styles.notifTitleRow}>
                      <Text style={[styles.notifTitle, { color: colors.text, fontWeight: n.is_read ? '500' : '700' }]} numberOfLines={1}>
                        {n.title}
                      </Text>
                      {!n.is_read && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
                    </View>
                    {n.body && <Text style={[styles.notifBody, { color: colors.textSecondary }]} numberOfLines={2}>{n.body}</Text>}
                    <Text style={[styles.notifTime, { color: colors.textMuted }]}>
                      {new Date(n.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' } as any)}
                    </Text>
                  </View>
                </TouchableOpacity>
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
  emptyWrap: { padding: 60, alignItems: 'center', gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  emptySubtext: { fontSize: 13 },
  notifCard: {
    marginHorizontal: 16, marginBottom: 8, borderRadius: 16,
    padding: 14, flexDirection: 'row', gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03, shadowRadius: 6, elevation: 1,
  },
  notifIcon: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  notifEmoji: { fontSize: 20 },
  notifContent: { flex: 1, gap: 4 },
  notifTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  notifTitle: { flex: 1, fontSize: 14 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  notifBody: { fontSize: 12, lineHeight: 18 },
  notifTime: { fontSize: 11 },
});
