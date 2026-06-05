import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
  Dimensions, Image, StatusBar
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  FadeInDown, 
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../lib/api';

const { width } = Dimensions.get('window');

// Premium moody architectural image from Unsplash (matching landing page)
const BG_IMAGE = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1000&auto=format&fit=crop';

export default function LoginScreen() {
  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const bgScale = useSharedValue(1);

  useEffect(() => {
    // Cinematic slow-zoom background
    bgScale.value = withRepeat(
      withTiming(1.15, { duration: 25000 }),
      -1,
      true
    );
  }, []);

  const bgAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bgScale.value }],
  }));

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter email and password.');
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
      Alert.alert('Login Failed', err.response?.data?.error || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Cinematic Animated Background */}
      <Animated.Image 
        source={{ uri: BG_IMAGE }} 
        style={[StyleSheet.absoluteFillObject, bgAnimStyle]} 
        resizeMode="cover"
      />

      {/* Heavy Dark Overlay for Text Readability */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)', '#000000']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.kav}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <Animated.View entering={FadeIn.delay(100)} style={{ zIndex: 10 }}>
            <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
              <Text style={s.backText}>‹  BACK</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Header */}
          <Animated.View entering={FadeInDown.delay(200).duration(800)} style={s.header}>
            <View style={s.logoOuter}>
              <View style={s.logoBox}>
                <Image source={require('../assets/images/aapp.jpeg')} style={s.logoImage} />
              </View>
            </View>
            <Text style={s.title}>WELCOME BACK</Text>
            <Text style={s.subtitle}>SIGN IN TO CONTINUE</Text>
          </Animated.View>

          {/* Glassmorphism Card */}
          <Animated.View entering={FadeInDown.delay(400).duration(800)} style={s.card}>

            {/* Email */}
            <View style={s.fieldGroup}>
              <Text style={s.label}>EMAIL ADDRESS</Text>
              <View style={[s.inputRow, {
                borderColor: focused === 'email' ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.15)',
                backgroundColor: focused === 'email' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)'
              }]}>
                <Text style={[s.inputIcon, focused === 'email' && { color: '#FFF' }]}>✉</Text>
                <TextInput
                  style={s.input}
                  placeholder="your@email.com"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            {/* Password */}
            <View style={s.fieldGroup}>
              <Text style={s.label}>PASSWORD</Text>
              <View style={[s.inputRow, {
                borderColor: focused === 'password' ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.15)',
                backgroundColor: focused === 'password' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)'
              }]}>
                <Text style={[s.inputIcon, focused === 'password' && { color: '#FFF' }]}>⊕</Text>
                <TextInput
                  style={s.input}
                  placeholder="Enter your password"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPwd}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                />
                <TouchableOpacity onPress={() => setShowPwd(!showPwd)}>
                  <Text style={s.togglePwd}>{showPwd ? 'HIDE' : 'SHOW'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Login Button */}
            <TouchableOpacity onPress={handleLogin} disabled={loading} activeOpacity={0.8} style={{ marginTop: 12 }}>
              <LinearGradient 
                colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']} 
                start={{x:0, y:0}} end={{x:1,y:1}}
                style={[s.loginBtn, loading && { opacity: 0.5 }]}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.loginBtnText}>ACCESS PORTAL</Text>}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Notice */}
          <Animated.View entering={FadeInDown.delay(600).duration(800)} style={s.notice}>
            <View style={s.noticeBadge}>
              <Text style={s.noticeIcon}>ℹ</Text>
              <Text style={s.noticeText}>
                Access is restricted to registered residents. Contact your admin for setup.
              </Text>
            </View>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40, zIndex: 2 },
  backBtn: { marginBottom: 16, padding: 8, alignSelf: 'flex-start' },
  backText: { fontSize: 13, fontWeight: '800', color: '#FFF', letterSpacing: 2, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 6 },
  header: { alignItems: 'center', marginBottom: 40, gap: 12 },
  logoOuter: {
    width: 90, height: 90, borderRadius: 45,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  logoBox: { 
    width: 72, height: 72, borderRadius: 36, 
    alignItems: 'center', justifyContent: 'center', 
    overflow: 'hidden', backgroundColor: '#FFF',
  },
  logoImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  title: { fontSize: 24, fontWeight: '700', color: '#FFF', letterSpacing: 6, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.9)', textShadowOffset: { width: 0, height: 4 }, textShadowRadius: 10 },
  subtitle: { fontSize: 10, fontWeight: '700', textAlign: 'center', color: 'rgba(255,255,255,0.9)', letterSpacing: 3, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 6 },
  card: {
    borderRadius: 20, padding: 24, gap: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  fieldGroup: { gap: 10 },
  label: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.85)', letterSpacing: 1.5 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 16,
    borderWidth: 1,
  },
  inputIcon: { fontSize: 16, color: 'rgba(255,255,255,0.4)' },
  input: { flex: 1, fontSize: 15, fontWeight: '500', color: '#FFF' },
  togglePwd: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.8)', letterSpacing: 1 },
  loginBtn: {
    paddingVertical: 18, borderRadius: 12, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  loginBtnText: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 3 },
  notice: { marginTop: 32 },
  noticeBadge: { 
    flexDirection: 'row', gap: 12, padding: 16, borderRadius: 12, 
    borderWidth: 1, alignItems: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)',
  },
  noticeIcon: { fontSize: 14, marginTop: 1, color: 'rgba(255,255,255,0.5)' },
  noticeText: { flex: 1, fontSize: 12, lineHeight: 20, fontWeight: '500', color: 'rgba(255,255,255,0.8)', letterSpacing: 0.5 },
});
