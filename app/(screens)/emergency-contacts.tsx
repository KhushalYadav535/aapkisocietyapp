import { View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { emergencyContactAPI } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

export default function EmergencyContactsScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['emergency-contacts'],
    queryFn: () => emergencyContactAPI.getAll().then(r => r.data),
  });

  const contacts: any[] = data?.contacts || data?.emergency_contacts || [];

  const CATEGORY_EMOJI: Record<string, string> = {
    POLICE: '👮', FIRE: '🚒', AMBULANCE: '🚑', HOSPITAL: '🏥',
    SOCIETY: '🏢', SECURITY: '🛡️', OTHER: '📞',
  };

  const CATEGORY_COLORS: Record<string, [string, string]> = {
    POLICE: ['#1d4ed8', '#1e40af'],
    FIRE: ['#ef4444', '#dc2626'],
    AMBULANCE: ['#10b981', '#059669'],
    HOSPITAL: ['#0ea5e9', '#0284c7'],
    SECURITY: ['#6366f1', '#4f46e5'],
    SOCIETY: ['#f59e0b', '#d97706'],
    OTHER: ['#64748b', '#475569'],
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <LinearGradient colors={['#14b8a6', '#0d9488']} style={styles.header}>
          <Text style={styles.headerTitle}>📞 Emergency Contacts</Text>
          <Text style={styles.headerSub}>Important numbers always handy</Text>
        </LinearGradient>

        {/* Quick Emergency Numbers */}
        <Animated.View entering={FadeInDown.delay(50).duration(500)}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>🇮🇳 National Emergency</Text>
          <View style={styles.quickGrid}>
            {[
              { label: 'Police', number: '100', emoji: '👮', colors: ['#1d4ed8', '#1e40af'] as [string,string] },
              { label: 'Fire', number: '101', emoji: '🚒', colors: ['#ef4444', '#dc2626'] as [string,string] },
              { label: 'Ambulance', number: '108', emoji: '🚑', colors: ['#10b981', '#059669'] as [string,string] },
              { label: 'Disaster', number: '1078', emoji: '⛑️', colors: ['#f59e0b', '#d97706'] as [string,string] },
            ].map((c, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => Linking.openURL(`tel:${c.number}`)}
                activeOpacity={0.8}
                style={styles.quickCard}
              >
                <LinearGradient colors={c.colors} style={styles.quickCardGrad}>
                  <Text style={styles.quickEmoji}>{c.emoji}</Text>
                  <Text style={styles.quickNumber}>{c.number}</Text>
                  <Text style={styles.quickLabel}>{c.label}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Society Contacts */}
        {contacts.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>🏢 Society Contacts</Text>
            {isLoading ? (
              <View style={styles.loadingWrap}><ActivityIndicator size="large" color={colors.primary} /></View>
            ) : (
              contacts.map((c: any, i: number) => {
                const cat = c.category?.toUpperCase() || 'OTHER';
                const emoji = CATEGORY_EMOJI[cat] || CATEGORY_EMOJI.OTHER;
                const gradColors = CATEGORY_COLORS[cat] || CATEGORY_COLORS.OTHER;
                return (
                  <Animated.View key={c.id || i} entering={FadeInDown.delay(100 + i * 60).duration(400)}>
                    <View style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                      <View style={styles.contactRow}>
                        <LinearGradient colors={gradColors} style={styles.contactIcon}>
                          <Text style={styles.contactEmoji}>{emoji}</Text>
                        </LinearGradient>
                        <View style={styles.contactInfo}>
                          <Text style={[styles.contactName, { color: colors.text }]}>{c.name}</Text>
                          <Text style={[styles.contactRole, { color: colors.textSecondary }]}>{c.role || c.category}</Text>
                          {c.phone && <Text style={[styles.contactPhone, { color: colors.textMuted }]}>{c.phone}</Text>}
                        </View>
                        {c.phone && (
                          <TouchableOpacity
                            onPress={() => Linking.openURL(`tel:${c.phone}`)}
                            style={styles.callBtn}
                          >
                            <LinearGradient colors={gradColors} style={styles.callBtnGrad}>
                              <Text style={styles.callBtnText}>📞 Call</Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  </Animated.View>
                );
              })
            )}
          </>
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
  sectionTitle: { fontSize: 15, fontWeight: '700', paddingHorizontal: 16, marginBottom: 12, marginTop: 8 },
  quickGrid: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 8 },
  quickCard: { flex: 1 },
  quickCardGrad: {
    borderRadius: 16, padding: 14, alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 8, elevation: 4,
  },
  quickEmoji: { fontSize: 24 },
  quickNumber: { fontSize: 20, fontWeight: '900', color: '#fff' },
  quickLabel: { fontSize: 10, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  loadingWrap: { padding: 40, alignItems: 'center' },
  contactCard: {
    marginHorizontal: 16, marginBottom: 10, borderRadius: 16, padding: 14, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  contactIcon: { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  contactEmoji: { fontSize: 22 },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 15, fontWeight: '700' },
  contactRole: { fontSize: 12, marginTop: 2 },
  contactPhone: { fontSize: 12 },
  callBtn: {},
  callBtnGrad: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99 },
  callBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
