import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  User,
  Mail,
  Phone,
  Building2,
  UserPen,
  Lock,
  Bell,
  Car,
  Users,
  PhoneCall,
  Moon,
  Sun,
  ChevronRight,
  LogOut,
  ShieldCheck,
} from 'lucide-react-native';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { Colors, Typography } from '../../constants/Colors';
import { authAPI } from '../../lib/api';
import { SurfaceCard, SectionHeader, PrimaryButton } from '../../components/EditorialUI';

function InfoRow({ icon: Icon, label, value, colors, last = false }: any) {
  return (
    <View style={[rowS.wrap, { borderBottomColor: colors.separator, borderBottomWidth: last ? 0 : 1 }]}>
      <View style={[rowS.iconBox, { backgroundColor: colors.surfaceSecondary }]}>
        <Icon size={16} color={colors.textSecondary} strokeWidth={2.2} />
      </View>
      <View style={rowS.content}>
        <Text style={[rowS.label, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[rowS.value, { color: colors.text }]}>{value || '—'}</Text>
      </View>
    </View>
  );
}

const rowS = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, gap: 14 },
  iconBox: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  label: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  value: { fontSize: 14, fontWeight: '600' },
});

function ActionRow({ icon: Icon, iconColor, iconBg, label, onPress, colors, last = false, right }: any) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[s.actionRow, { borderBottomColor: colors.separator, borderBottomWidth: last ? 0 : 1 }]}
    >
      <View style={[s.actionIcon, { backgroundColor: iconBg || colors.surfaceSecondary }]}>
        <Icon size={17} color={iconColor || colors.text} strokeWidth={2.2} />
      </View>
      <Text style={[s.actionLabel, { color: colors.text }]}>{label}</Text>
      {right || <ChevronRight size={18} color={colors.textMuted} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const colors = Colors[theme];
  const isDark = theme === 'dark';

  const [showEdit, setShowEdit] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
  });
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirm: '',
  });

  const updateMutation = useMutation({
    mutationFn: () => authAPI.updateProfile(editForm),
    onSuccess: (res) => {
      updateUser(res.data.user);
      setShowEdit(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Updated', 'Profile saved.');
    },
    onError: () => Alert.alert('Error', 'Failed to update profile.'),
  });

  const pwdMutation = useMutation({
    mutationFn: () => authAPI.changePassword(pwdForm.currentPassword, pwdForm.newPassword),
    onSuccess: () => {
      setShowPwd(false);
      setPwdForm({ currentPassword: '', newPassword: '', confirm: '' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Done', 'Password changed.');
    },
    onError: (err: any) => Alert.alert('Error', err.response?.data?.error || 'Failed.'),
  });

  const initials = `${(user?.first_name || 'R')[0]}${(user?.last_name || '')[0] || ''}`.toUpperCase();

  const handleLogout = () =>
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
        {/* ── Digital Resident ID Card Header ── */}
        <Animated.View entering={FadeIn.duration(400)} style={s.idCardWrap}>
          <LinearGradient
            colors={isDark ? ['#111827', '#1E1B4B'] : ['#FFFFFF', '#F3F5FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[s.idCard, { borderColor: isDark ? '#2E3650' : '#DFE4FA' }]}
          >
            <View style={s.idOrb} />
            <View style={s.idTopRow}>
              <Text style={[s.idEyebrow, { color: colors.primary }]}>DIGITAL RESIDENT ID</Text>
              <View style={[s.verifiedSeal, { backgroundColor: colors.successBg }]}>
                <ShieldCheck size={12} color={colors.success} strokeWidth={2.4} />
                <Text style={[s.verifiedText, { color: colors.success }]}>VERIFIED</Text>
              </View>
            </View>

            <View style={s.idCenterRow}>
              <View style={[s.avatarRing, { backgroundColor: colors.text }]}>
                <Text style={[s.avatarText, { color: colors.surface }]}>{initials}</Text>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[s.fullName, Typography.serif, { color: colors.text }]} numberOfLines={1}>
                  {user?.first_name} {user?.last_name}
                </Text>
                <Text style={[s.emailText, { color: colors.textSecondary }]} numberOfLines={1}>
                  {user?.email}
                </Text>
              </View>
            </View>

            <View style={[s.badgeRow, { borderTopColor: isDark ? '#273046' : '#E5E9F7' }]}>
              <View style={[s.roleBadge, { backgroundColor: colors.primaryLight }]}>
                <Text style={[s.roleBadgeText, { color: colors.primary }]}>
                  {user?.role || 'Resident'}
                </Text>
              </View>
              {user?.flat_number && (
                <View style={[s.roleBadge, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.cardBorder }]}>
                  <Building2 size={13} color={colors.textSecondary} strokeWidth={2.2} />
                  <Text style={[s.roleBadgeText, { color: colors.text }]}>
                    {user.wing ? `Wing ${user.wing} · ` : ''}
                    {user.flat_number}
                  </Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ── Personal Info ── */}
        <Animated.View entering={FadeInDown.delay(60).duration(450)}>
          <SectionHeader title="PERSONAL INFORMATION" />
          <View style={s.sectionPad}>
            <SurfaceCard noPadding>
              <InfoRow icon={User} label="First Name" value={user?.first_name} colors={colors} />
              <InfoRow icon={User} label="Last Name" value={user?.last_name} colors={colors} />
              <InfoRow icon={Mail} label="Email" value={user?.email} colors={colors} />
              <InfoRow icon={Phone} label="Phone" value={user?.phone} colors={colors} />
              <InfoRow
                icon={Building2}
                label="Flat"
                value={
                  user?.flat_number
                    ? `${user.wing ? `Wing ${user.wing} · ` : ''}${user.flat_number}`
                    : undefined
                }
                colors={colors}
                last
              />
            </SurfaceCard>
          </View>
        </Animated.View>

        {/* ── Account Settings ── */}
        <Animated.View entering={FadeInDown.delay(120).duration(450)}>
          <SectionHeader title="ACCOUNT SETTINGS" />
          <View style={s.sectionPad}>
            <SurfaceCard noPadding>
              <ActionRow
                icon={UserPen}
                iconColor="#4F46E5"
                iconBg="#EEF2FF"
                label="Edit Profile"
                onPress={() => {
                  setEditForm({
                    first_name: user?.first_name || '',
                    last_name: user?.last_name || '',
                    phone: user?.phone || '',
                  });
                  setShowEdit(true);
                }}
                colors={colors}
              />
              <ActionRow
                icon={Lock}
                iconColor="#0284C7"
                iconBg="#F0F9FF"
                label="Change Password"
                onPress={() => setShowPwd(true)}
                colors={colors}
              />
              <ActionRow
                icon={Bell}
                iconColor="#D97706"
                iconBg="#FFFBEB"
                label="Notifications"
                onPress={() => router.push('/(screens)/notifications')}
                colors={colors}
              />
              <ActionRow
                icon={theme === 'dark' ? Moon : Sun}
                iconColor={theme === 'dark' ? '#818CF8' : '#D97706'}
                iconBg={theme === 'dark' ? '#1E1B4B' : '#FFFBEB'}
                label={theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                colors={colors}
                last
                right={
                  <Switch
                    value={theme === 'dark'}
                    onValueChange={toggleTheme}
                    trackColor={{ false: '#E2E8F0', true: colors.primaryDark }}
                    thumbColor="#FFFFFF"
                  />
                }
              />
            </SurfaceCard>
          </View>
        </Animated.View>

        {/* ── Quick Links ── */}
        <Animated.View entering={FadeInDown.delay(180).duration(450)}>
          <SectionHeader title="QUICK LINKS" />
          <View style={s.sectionPad}>
            <SurfaceCard noPadding>
              {[
                { icon: Car, color: '#7C3AED', bg: '#F5F3FF', label: 'My Vehicles', route: '/(screens)/vehicles' },
                { icon: Users, color: '#4F46E5', bg: '#EEF2FF', label: 'Visitor Log', route: '/(screens)/visitors' },
                { icon: Building2, color: '#059669', bg: '#ECFDF5', label: 'Facility Bookings', route: '/(screens)/facilities' },
                { icon: PhoneCall, color: '#0D9488', bg: '#F0FDFA', label: 'Emergency Contacts', route: '/(screens)/emergency-contacts' },
              ].map((item, i, arr) => (
                <ActionRow
                  key={i}
                  icon={item.icon}
                  iconColor={item.color}
                  iconBg={item.bg}
                  label={item.label}
                  onPress={() => router.push(item.route as any)}
                  colors={colors}
                  last={i === arr.length - 1}
                />
              ))}
            </SurfaceCard>
          </View>
        </Animated.View>

        {/* ── Sign Out ── */}
        <Animated.View entering={FadeInDown.delay(240).duration(450)} style={{ marginTop: 22, paddingHorizontal: 20 }}>
          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.85}
            style={[s.logoutBtn, { backgroundColor: colors.errorBg, borderColor: colors.error + '30' }]}
          >
            <LogOut size={18} color={colors.error} strokeWidth={2.2} />
            <Text style={[s.logoutText, { color: colors.error }]}>Sign Out</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>

      {/* Edit Modal */}
      <Modal
        visible={showEdit}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowEdit(false)}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[s.modal, { backgroundColor: colors.background }]}>
            <View style={[s.modalHandle, { backgroundColor: colors.cardBorder }]} />
            <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setShowEdit(false)}>
                <Text style={[s.modalCancel, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.modalBody}>
              {[
                { label: 'FIRST NAME', key: 'first_name', ph: 'Rajesh' },
                { label: 'LAST NAME', key: 'last_name', ph: 'Sharma' },
                { label: 'PHONE', key: 'phone', ph: '9876543210', kb: 'phone-pad' },
              ].map((f) => (
                <View key={f.key} style={s.fieldGroup}>
                  <Text style={[s.fieldLabel, { color: colors.textMuted }]}>{f.label}</Text>
                  <TextInput
                    style={[
                      s.fieldInput,
                      { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.text },
                    ]}
                    value={(editForm as any)[f.key]}
                    onChangeText={(v) => setEditForm((p) => ({ ...p, [f.key]: v }))}
                    placeholder={f.ph}
                    placeholderTextColor={colors.textMuted}
                    keyboardType={(f.kb as any) || 'default'}
                  />
                </View>
              ))}
              <PrimaryButton
                label="Save Changes"
                loading={updateMutation.isPending}
                onPress={() => updateMutation.mutate()}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Password Modal */}
      <Modal
        visible={showPwd}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPwd(false)}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[s.modal, { backgroundColor: colors.background }]}>
            <View style={[s.modalHandle, { backgroundColor: colors.cardBorder }]} />
            <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>Change Password</Text>
              <TouchableOpacity onPress={() => setShowPwd(false)}>
                <Text style={[s.modalCancel, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.modalBody}>
              {[
                { label: 'CURRENT PASSWORD', key: 'currentPassword', ph: 'Enter current password' },
                { label: 'NEW PASSWORD', key: 'newPassword', ph: 'Min 8 characters' },
                { label: 'CONFIRM PASSWORD', key: 'confirm', ph: 'Re-enter new password' },
              ].map((f) => (
                <View key={f.key} style={s.fieldGroup}>
                  <Text style={[s.fieldLabel, { color: colors.textMuted }]}>{f.label}</Text>
                  <TextInput
                    style={[
                      s.fieldInput,
                      { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.text },
                    ]}
                    value={(pwdForm as any)[f.key]}
                    onChangeText={(v) => setPwdForm((p) => ({ ...p, [f.key]: v }))}
                    placeholder={f.ph}
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry
                  />
                </View>
              ))}
              <PrimaryButton
                label="Update Password"
                loading={pwdMutation.isPending}
                onPress={() => {
                  if (pwdForm.newPassword !== pwdForm.confirm) {
                    Alert.alert('Mismatch', 'Passwords do not match.');
                    return;
                  }
                  if (pwdForm.newPassword.length < 8) {
                    Alert.alert('Too Short', 'Min 8 characters.');
                    return;
                  }
                  pwdMutation.mutate();
                }}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 115 },
  idCardWrap: {
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingHorizontal: 20,
  },
  idCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    overflow: 'hidden',
    gap: 16,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 22,
    elevation: 4,
  },
  idOrb: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(79, 70, 229, 0.06)',
    top: -50,
    right: -40,
  },
  idTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  idEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  verifiedSeal: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  verifiedText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  idCenterRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarRing: { width: 62, height: 62, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  fullName: { fontSize: 22, fontWeight: '800', letterSpacing: -0.7 },
  emailText: { fontSize: 13, fontWeight: '500' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 14, borderTopWidth: 1 },
  roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  roleBadgeText: { fontSize: 12, fontWeight: '700' },
  sectionPad: { paddingHorizontal: 20 },
  actionRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, gap: 14 },
  actionIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  logoutText: { fontSize: 15, fontWeight: '700' },
  modal: { flex: 1 },
  modalHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  modalCancel: { fontSize: 15, fontWeight: '600' },
  modalBody: { padding: 20, gap: 18 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  fieldInput: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, height: 52, fontSize: 15 },
});
