import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Image,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react-native';
import { Typography } from '../constants/Colors';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../lib/api';

export default function LoginScreen() {
  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMsg(null);
    if (!email.trim() || !password.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.login(email.trim().toLowerCase(), password);
      const { token, user } = res.data;
      await setAuth(user, token);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(tabs)');
    } catch (err: any) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const serverMsg =
        err.response?.data?.error ||
        'Unable to sign in. Please check your credentials and try again.';
      setErrorMsg(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="dark-content" />

      <LinearGradient
        colors={['#ECE9E0', '#F6F4EF', '#F6F4EF']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={s.ambientOrb} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={s.kav}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Navigation Bar */}
          <Animated.View entering={FadeIn.duration(400)} style={s.topNav}>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                router.back();
              }}
              activeOpacity={0.7}
              style={s.backBtn}
            >
              <ArrowLeft size={18} color="#141413" strokeWidth={2.2} />
            </TouchableOpacity>
            <View style={s.portalPill}>
              <View style={s.portalDot} />
              <Text style={s.portalPillText}>RESIDENT PORTAL</Text>
            </View>
          </Animated.View>

          {/* Brand & Editorial Header */}
          <Animated.View entering={FadeInDown.delay(80).duration(500)} style={s.header}>
            <View style={s.logoFrame}>
              <Image
                source={require('../assets/images/aapp.jpeg')}
                style={s.logoImg}
              />
            </View>
            <Text style={s.eyebrow}>AAPKI SOCIETY</Text>
            <Text style={[s.title, Typography.serif]}>Welcome back</Text>
            <Text style={s.subtitle}>
              Sign in with your registered society email to access your flat, bills, and community updates.
            </Text>
          </Animated.View>

          {/* Floating Porcelain Auth Card */}
          <Animated.View entering={FadeInDown.delay(160).duration(500)} style={s.card}>
            {errorMsg ? (
              <View style={s.errorBanner}>
                <AlertCircle size={16} color="#BE123C" strokeWidth={2.2} />
                <Text style={s.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            {/* Email Field */}
            <View style={s.fieldGroup}>
              <Text style={s.label}>EMAIL ADDRESS</Text>
              <View
                style={[
                  s.inputRow,
                  focused === 'email' ? s.inputRowFocused : s.inputRowIdle,
                ]}
              >
                <Mail
                  size={18}
                  color={focused === 'email' ? '#3B49DF' : '#9C968E'}
                  strokeWidth={2}
                />
                <TextInput
                  style={s.input}
                  placeholder="name@society.com"
                  placeholderTextColor="#9C968E"
                  value={email}
                  onChangeText={(t) => {
                    setEmail(t);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            {/* Password Field */}
            <View style={s.fieldGroup}>
              <Text style={s.label}>PASSWORD</Text>
              <View
                style={[
                  s.inputRow,
                  focused === 'password' ? s.inputRowFocused : s.inputRowIdle,
                ]}
              >
                <Lock
                  size={18}
                  color={focused === 'password' ? '#3B49DF' : '#9C968E'}
                  strokeWidth={2}
                />
                <TextInput
                  style={s.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#9C968E"
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  secureTextEntry={!showPwd}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                />
                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync();
                    setShowPwd(!showPwd);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  {showPwd ? (
                    <EyeOff size={18} color="#57534E" strokeWidth={2} />
                  ) : (
                    <Eye size={18} color="#9C968E" strokeWidth={2} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Primary CTA */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.86}
              style={[s.loginBtn, loading && { opacity: 0.7 }]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={s.loginBtnText}>Sign In to Portal</Text>
                  <View style={s.loginIconCircle}>
                    <ArrowRight size={17} color="#141413" strokeWidth={2.4} />
                  </View>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Trust & Help Footer */}
          <Animated.View entering={FadeInDown.delay(240).duration(500)} style={s.footer}>
            <View style={s.trustBox}>
              <ShieldCheck size={18} color="#3B49DF" strokeWidth={2} />
              <Text style={s.trustText}>
                Access is restricted to verified society residents. Contact your Society Administrator if you need login credentials.
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4EF',
  },
  ambientOrb: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(59, 73, 223, 0.05)',
    top: -100,
    right: -60,
  },
  kav: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: 36,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4DC',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  portalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4DC',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
  },
  portalDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3B49DF',
  },
  portalPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#57534E',
    letterSpacing: 1.2,
  },
  header: {
    marginBottom: 28,
  },
  logoFrame: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4DC',
    overflow: 'hidden',
    marginBottom: 18,
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  logoImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: '#3B49DF',
    letterSpacing: 1.6,
    marginBottom: 6,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#141413',
    letterSpacing: -0.8,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#57534E',
    lineHeight: 22,
    fontWeight: '400',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    gap: 18,
    borderWidth: 1,
    borderColor: '#E8E4DC',
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.05,
    shadowRadius: 28,
    elevation: 4,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#BE123C',
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: '#57534E',
    letterSpacing: 1.1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 54,
    borderWidth: 1.5,
  },
  inputRowIdle: {
    backgroundColor: '#F6F4EF',
    borderColor: '#E2DDD3',
  },
  inputRowFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: '#3B49DF',
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#141413',
  },
  loginBtn: {
    height: 58,
    borderRadius: 16,
    backgroundColor: '#141413',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 22,
    paddingRight: 9,
    marginTop: 6,
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 5,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  loginIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    marginTop: 24,
  },
  trustBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4DC',
    borderRadius: 16,
    padding: 16,
  },
  trustText: {
    flex: 1,
    fontSize: 12,
    color: '#57534E',
    lineHeight: 18,
    fontWeight: '500',
  },
});
