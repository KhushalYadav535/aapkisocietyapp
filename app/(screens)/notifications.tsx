import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { notificationAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import { PageHeader, SurfaceCard, EmptyState } from '../../components/EditorialUI';
import {
  Bell,
  ReceiptText,
  AlertCircle,
  Megaphone,
  Users,
  ShieldAlert,
} from 'lucide-react-native';

const TYPE_CONFIG: Record<string, { icon: any; bg: string; color: string }> = {
  BILLING: { icon: ReceiptText, bg: '#F0F9FF', color: '#0284C7' },
  COMPLAINT: { icon: AlertCircle, bg: '#FFF7ED', color: '#EA580C' },
  NOTICE: { icon: Megaphone, bg: '#EEF2FF', color: '#4F46E5' },
  VISITOR: { icon: Users, bg: '#ECFDF5', color: '#059669' },
  SOS: { icon: ShieldAlert, bg: '#FFF1F2', color: '#E11D48' },
  GENERAL: { icon: Bell, bg: '#F1F5F9', color: '#475569' },
};

export default function NotificationsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const qc = useQueryClient();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationAPI.getAll().then((r) => r.data),
  });

  const readMutation = useMutation({
    mutationFn: (id: string) => notificationAPI.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications: any[] = data?.notifications || [];
  const unreadCount = notifications.filter((n: any) => !n.is_read).length;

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
          eyebrow="ACTIVITY FEED"
          title="Notifications"
          subtitle={`${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
        />

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You're all caught up"
            subtitle="Alerts for bills, gate visitors, and circulars will appear here."
          />
        ) : (
          <View style={styles.list}>
            {notifications.map((n: any, i: number) => {
              const cfg = TYPE_CONFIG[n.type?.toUpperCase()] || TYPE_CONFIG.GENERAL;
              const Icon = cfg.icon;
              return (
                <Animated.View key={n.id} entering={FadeInDown.delay(i * 40).duration(350)}>
                  <SurfaceCard
                    onPress={() => {
                      if (!n.is_read) readMutation.mutate(n.id);
                    }}
                    style={[
                      styles.notifCard,
                      !n.is_read ? { borderColor: colors.primary + '45' } : undefined,
                    ]}
                  >
                    <View style={[styles.notifIcon, { backgroundColor: cfg.bg }]}>
                      <Icon size={18} color={cfg.color} strokeWidth={2.2} />
                    </View>
                    <View style={styles.notifContent}>
                      <View style={styles.notifTitleRow}>
                        <Text
                          style={[
                            styles.notifTitle,
                            { color: colors.text, fontWeight: n.is_read ? '600' : '800' },
                          ]}
                          numberOfLines={1}
                        >
                          {n.title}
                        </Text>
                        {!n.is_read && (
                          <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
                        )}
                      </View>
                      {n.body ? (
                        <Text style={[styles.notifBody, { color: colors.textSecondary }]} numberOfLines={2}>
                          {n.body}
                        </Text>
                      ) : null}
                      <Text style={[styles.notifTime, { color: colors.textMuted }]}>
                        {new Date(n.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        } as any)}
                      </Text>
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
  notifCard: { marginHorizontal: 20, marginBottom: 10, padding: 14, flexDirection: 'row', gap: 12 },
  notifIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  notifContent: { flex: 1, gap: 4 },
  notifTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  notifTitle: { flex: 1, fontSize: 14, letterSpacing: -0.1 },
  unreadDot: { width: 7, height: 7, borderRadius: 3.5 },
  notifBody: { fontSize: 12, lineHeight: 18 },
  notifTime: { fontSize: 11, fontWeight: '500' },
});
