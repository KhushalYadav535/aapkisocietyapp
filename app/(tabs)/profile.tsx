import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, Switch, TextInput, Modal, KeyboardAvoidingView,
  Platform, ActivityIndicator, Dimensions, StatusBar,
} from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { User, Mail, Phone, Building, UserPen, Lock, Bell, Car, Users, PhoneCall, Moon, Sun, ChevronRight } from 'lucide-react-native';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import { authAPI } from '../../lib/api';

const { width } = Dimensions.get('window');

const ROLE_GRAD: Record<string, [string, string]> = {
  RESIDENT:  ['#5B4FE9', '#8B5CF6'],
  COMMITTEE: ['#3B82F6', '#2563EB'],
  TREASURER: ['#10B981', '#059669'],
  ADMIN:     ['#EF4444', '#DC2626'],
};

function InfoRow({ icon: Icon, label, value, colors, last = false }: any) {
  return (
    <View style={[rowS.wrap, { borderBottomColor: colors.separator, borderBottomWidth: last ? 0 : 1 }]}>
      <View style={[rowS.iconBox, { backgroundColor: colors.surfaceSecondary }]}>
        <Icon size={16} color={colors.textSecondary} strokeWidth={2.5} />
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
  label: { fontSize: 11, fontWeight: '500', marginBottom: 2 },
  value: { fontSize: 14, fontWeight: '600' },
});

function ActionRow({ icon: Icon, iconGrad, label, onPress, colors, last = false, right }: any) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[s.actionRow, { borderBottomColor: colors.separator, borderBottomWidth: last ? 0 : 1 }]}
    >
      <LinearGradient colors={iconGrad || [colors.surfaceSecondary, colors.surfaceSecondary]} style={s.actionIcon}>
        <Icon size={18} color="#fff" strokeWidth={2.5} />
      </LinearGradient>
      <Text style={[s.actionLabel, { color: colors.text }]}>{label}</Text>
      {right || <ChevronRight size={20} color={colors.textMuted} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const colors = Colors[theme];

  const [showEdit, setShowEdit] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [editForm, setEditForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });

  const grad = ROLE_GRAD[user?.role || ''] || ['#5B4FE9', '#8B5CF6'] as [string, string];

  const updateMutation = useMutation({
    mutationFn: () => authAPI.updateProfile(editForm),
    onSuccess: (res) => { updateUser(res.data.user); setShowEdit(false); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); Alert.alert('✅ Updated', 'Profile saved.'); },
    onError: () => Alert.alert('Error', 'Failed to update profile.'),
  });

  const pwdMutation = useMutation({
    mutationFn: () => authAPI.changePassword(pwdForm.currentPassword, pwdForm.newPassword),
    onSuccess: () => { setShowPwd(false); setPwdForm({ currentPassword: '', newPassword: '', confirm: '' }); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); Alert.alert('✅ Done', 'Password changed.'); },
    onError: (err: any) => Alert.alert('Error', err.response?.data?.error || 'Failed.'),
  });

  const initials = `${(user?.first_name || '')[0] || ''}${(user?.last_name || '')[0] || ''}`.toUpperCase();

  const handleLogout = () => Alert.alert('Sign Out', 'Are you sure?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Sign Out', style: 'destructive', onPress: async () => { await logout(); } },
  ]);

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* ── Avatar Header ── */}
        <Animated.View entering={FadeInDown.delay(0).duration(500)}>
          <LinearGradient colors={['#1A1040', '#2D1B69', '#4338CA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.headerBg}>
            <View style={s.heroBlob1} />
            <View style={s.heroBlob2} />
            <View style={s.headerContent}>
              <LinearGradient colors={grad} style={s.avatarRing}>
                <Text style={s.avatarText}>{initials}</Text>
              </LinearGradient>
              <Text style={s.fullName}>{user?.first_name} {user?.last_name}</Text>
              <Text style={s.emailText}>{user?.email}</Text>
              <View style={s.badgeRow}>
                <View style={s.roleBadge}>
                  <Text style={s.roleBadgeText}>◎  {user?.role || 'Resident'}</Text>
                </View>
                {user?.flat_number && (
                  <View style={s.roleBadge}>
                    <Text style={s.roleBadgeText}>
                      ⌂  {user.wing ? `Wing ${user.wing} · ` : ''}{user.flat_number}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ── Personal Info ── */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={s.cardTitleRow}>
              <Text style={[s.cardTitle, { color: colors.text }]}>Personal Information</Text>
            </View>
            <InfoRow icon={User} label="First Name"   value={user?.first_name} colors={colors} />
            <InfoRow icon={User} label="Last Name"    value={user?.last_name}  colors={colors} />
            <InfoRow icon={Mail} label="Email"        value={user?.email}      colors={colors} />
            <InfoRow icon={Phone} label="Phone"        value={user?.phone}      colors={colors} />
            <InfoRow icon={Building} label="Flat"         value={user?.flat_number ? `${user.wing ? `Wing ${user.wing} · ` : ''}${user.flat_number}` : undefined} colors={colors} last />
          </View>
        </Animated.View>

        {/* ── Account Settings ── */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={s.cardTitleRow}>
              <Text style={[s.cardTitle, { color: colors.text }]}>Account Settings</Text>
            </View>
            <ActionRow icon={UserPen} iconGrad={['#5B4FE9','#8B5CF6']} label="Edit Profile"
              onPress={() => { setEditForm({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '' }); setShowEdit(true); }} colors={colors} />
            <ActionRow icon={Lock} iconGrad={['#3B82F6','#2563EB']} label="Change Password"
              onPress={() => setShowPwd(true)} colors={colors} />
            <ActionRow icon={Bell} iconGrad={['#F59E0B','#D97706']} label="Notifications"
              onPress={() => router.push('/(screens)/notifications')} colors={colors} />
            <ActionRow icon={theme === 'dark' ? Moon : Sun} iconGrad={theme === 'dark' ? ['#334155','#1E293B'] : ['#FCD34D','#F59E0B']}
              label={theme === 'dark' ? 'Dark Mode' : 'Light Mode'} colors={colors} last
              right={<Switch value={theme === 'dark'} onValueChange={toggleTheme} trackColor={{ false: '#E2E8F0', true: colors.primaryDark }} thumbColor={theme === 'dark' ? colors.primary : '#fff'} />}
            />
          </View>
        </Animated.View>

        {/* ── Quick Links ── */}
        <Animated.View entering={FadeInDown.delay(300).duration(500)}>
          <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={s.cardTitleRow}>
              <Text style={[s.cardTitle, { color: colors.text }]}>Quick Links</Text>
            </View>
            {[
              { icon: Car, grad: ['#8B5CF6','#7C3AED'] as [string,string], label: 'My Vehicles',         route: '/(screens)/vehicles' },
              { icon: Users, grad: ['#5B4FE9','#4338CA'] as [string,string], label: 'Visitor Log',          route: '/(screens)/visitors' },
              { icon: Building, grad: ['#10B981','#059669'] as [string,string], label: 'Facility Bookings',    route: '/(screens)/facilities' },
              { icon: PhoneCall, grad: ['#14B8A6','#0D9488'] as [string,string], label: 'Emergency Contacts',   route: '/(screens)/emergency-contacts' },
            ].map((item, i, arr) => (
              <ActionRow key={i} icon={item.icon} iconGrad={item.grad} label={item.label}
                onPress={() => router.push(item.route as any)} colors={colors} last={i === arr.length - 1} />
            ))}
          </View>
        </Animated.View>

        {/* ── Logout ── */}
        <Animated.View entering={FadeInDown.delay(400).duration(500)}>
          <TouchableOpacity onPress={handleLogout} activeOpacity={0.85} style={{ marginHorizontal: 16, marginBottom: 32 }}>
            <LinearGradient colors={['#FEF2F2','#FEF2F2']} style={[s.logoutBtn, { borderColor: '#FECACA' }]}>
              <Text style={s.logoutText}>Sign Out</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={showEdit} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowEdit(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[s.modal, { backgroundColor: colors.background }]}>
            <View style={s.modalHandle} />
            <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setShowEdit(false)}>
                <Text style={[s.modalCancel, { color: colors.error }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.modalBody}>
              {[{ label: 'First Name', key: 'first_name', ph: 'Rajesh' }, { label: 'Last Name', key: 'last_name', ph: 'Sharma' }, { label: 'Phone', key: 'phone', ph: '9876543210', kb: 'phone-pad' }].map(f => (
                <View key={f.key} style={s.fieldGroup}>
                  <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                  <TextInput style={[s.fieldInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} value={(editForm as any)[f.key]} onChangeText={v => setEditForm(p => ({ ...p, [f.key]: v }))} placeholder={f.ph} placeholderTextColor={colors.textMuted} keyboardType={(f.kb as any) || 'default'} />
                </View>
              ))}
              <TouchableOpacity onPress={() => updateMutation.mutate()} disabled={updateMutation.isPending} activeOpacity={0.85}>
                <LinearGradient colors={['#5B4FE9','#8B5CF6']} style={s.submitBtn}>
                  {updateMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={s.submitText}>Save Changes</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Password Modal */}
      <Modal visible={showPwd} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowPwd(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={[s.modal, { backgroundColor: colors.background }]}>
            <View style={s.modalHandle} />
            <View style={[s.modalHead, { borderBottomColor: colors.cardBorder }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>Change Password</Text>
              <TouchableOpacity onPress={() => setShowPwd(false)}>
                <Text style={[s.modalCancel, { color: colors.error }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.modalBody}>
              {[{ label: 'Current Password', key: 'currentPassword', ph: 'Enter current password' }, { label: 'New Password', key: 'newPassword', ph: 'Min 8 characters' }, { label: 'Confirm Password', key: 'confirm', ph: 'Re-enter new password' }].map(f => (
                <View key={f.key} style={s.fieldGroup}>
                  <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                  <TextInput style={[s.fieldInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} value={(pwdForm as any)[f.key]} onChangeText={v => setPwdForm(p => ({ ...p, [f.key]: v }))} placeholder={f.ph} placeholderTextColor={colors.textMuted} secureTextEntry />
                </View>
              ))}
              <TouchableOpacity
                onPress={() => {
                  if (pwdForm.newPassword !== pwdForm.confirm) { Alert.alert('Mismatch', 'Passwords do not match.'); return; }
                  if (pwdForm.newPassword.length < 8) { Alert.alert('Too Short', 'Min 8 characters.'); return; }
                  pwdMutation.mutate();
                }}
                disabled={pwdMutation.isPending} activeOpacity={0.85}
              >
                <LinearGradient colors={['#5B4FE9','#8B5CF6']} style={s.submitBtn}>
                  {pwdMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={s.submitText}>Update Password</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },

  headerBg: { 
    paddingTop: 60, // status bar
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden' 
  },
  heroBlob1: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.08)', top: -80, right: -40 },
  heroBlob2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -40, left: -20 },
  headerContent: { alignItems: 'center', gap: 6, zIndex: 1 },
  avatarRing: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', marginBottom: 6, borderWidth: 3, borderColor: 'rgba(255,255,255,0.2)' },
  avatarText: { fontSize: 32, fontWeight: '800', color: '#fff' },
  fullName: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  emailText: { fontSize: 13, color: 'rgba(255,255,255,0.55)' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  roleBadge: { backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
  roleBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  card: {
    marginHorizontal: 16, marginTop: 14, borderRadius: 22, borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2,
  },
  cardTitleRow: { paddingHorizontal: 18, paddingVertical: 14 },
  cardTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },

  actionRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, gap: 14, borderBottomWidth: 1 },
  actionIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { flex: 1, fontSize: 15, fontWeight: '600' },

  logoutBtn: { padding: 18, borderRadius: 20, borderWidth: 1.5, alignItems: 'center' },
  logoutText: { fontSize: 15, fontWeight: '700', color: '#DC2626' },

  modal: { flex: 1 },
  modalHandle: { width: 36, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  modalCancel: { fontSize: 15, fontWeight: '600' },
  modalBody: { padding: 20, gap: 16 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 13, fontWeight: '600' },
  fieldInput: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15 },
  submitBtn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#5B4FE9', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
