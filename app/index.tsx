import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  WalletCards,
  Users,
  Building2,
} from 'lucide-react-native';
import { Typography } from '../constants/Colors';

import { useAuthStore } from '../store/authStore';

const { width } = Dimensions.get('window');

const ARCH_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000&auto=format&fit=crop';

const SLIDES = [
  {
    key: 'living',
    eyebrow: '01 · ARCHITECTURAL LIVING',
    title: 'Society living,\nquietly refined.',
    subtitle:
      'Your entire residential community — bills, gate security, circulars, and club amenities — unified in one calm space.',
  },
  {
    key: 'finance',
    eyebrow: '02 · INSTANT TRANSPARENCY',
    title: 'Zero-friction\nbilling & ledger.',
    subtitle:
      'View itemized maintenance invoices, track payment history, and stay effortlessly up to date with society dues.',
  },
  {
    key: 'security',
    eyebrow: '03 · SMART GATE & SOS',
    title: 'Real-time gate\npeace of mind.',
    subtitle:
      'Approve visitors in seconds, manage family vehicles, and dispatch instant SOS alerts to security when it matters.',
  },
];

export default function OnboardingScreen() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const scrollRef = useRef<any>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    if (idx !== activeIndex && idx >= 0 && idx < SLIDES.length) {
      setActiveIndex(idx);
    }
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (activeIndex < SLIDES.length - 1) {
      scrollRef.current?.scrollTo({ x: (activeIndex + 1) * width, animated: true });
    } else {
      router.push('/login');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Warm Parchment Ambient Canvas */}
      <LinearGradient
        colors={['#ECE9E0', '#F6F4EF', '#F6F4EF']}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.ambientOrbTop} />
      <View style={styles.ambientOrbSide} />

      {/* Top Editorial Bar */}
      <Animated.View entering={FadeIn.duration(500)} style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoFrame}>
            <Image
              source={require('../assets/images/aapp.jpeg')}
              style={styles.logoImg}
            />
          </View>
          <View>
            <Text style={styles.brandTitle}>AAPKI SOCIETY</Text>
            <Text style={styles.brandSub}>RESIDENT EDITION</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync();
            router.push('/login');
          }}
          activeOpacity={0.7}
          style={styles.skipBtn}
        >
          <Text style={styles.skipText}>Sign In</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Paged Editorial Slides */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.pager}
      >
        {SLIDES.map((slide, idx) => (
          <View key={slide.key} style={[styles.slide, { width }]}>
            {/* Visual Showcase Card */}
            <Animated.View
              entering={FadeInDown.delay(100 + idx * 50).duration(500)}
              style={styles.visualContainer}
            >
              {idx === 0 && (
                <View style={styles.showcaseCard}>
                  <Image
                    source={{ uri: ARCH_IMAGE }}
                    style={styles.showcaseImage}
                    resizeMode="cover"
                  />
                  <LinearGradient
                    colors={['transparent', 'rgba(20,20,19,0.52)']}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.floatingTopPill}>
                    <View style={styles.liveDot} />
                    <Text style={styles.floatingTopText}>
                      Smart Community Portal
                    </Text>
                  </View>
                  <View style={styles.showcaseBottomMeta}>
                    <View style={styles.metaChip}>
                      <Building2 size={14} color="#141413" />
                      <Text style={styles.metaChipText}>Verified Flats</Text>
                    </View>
                    <View style={styles.metaChip}>
                      <Sparkles size={14} color="#3B49DF" />
                      <Text style={styles.metaChipText}>All-in-One</Text>
                    </View>
                  </View>
                </View>
              )}

              {idx === 1 && (
                <View style={styles.mockCardWrap}>
                  <View style={styles.mockInvoiceCard}>
                    <View style={styles.mockCardHeader}>
                      <View style={styles.mockIconIndigo}>
                        <WalletCards size={20} color="#3B49DF" />
                      </View>
                      <View style={styles.mockPaidPill}>
                        <CheckCircle2 size={12} color="#047857" />
                        <Text style={styles.mockPaidText}>PAID</Text>
                      </View>
                    </View>
                    <Text style={styles.mockMicroLabel}>MAINTENANCE · DEC 2026</Text>
                    <Text style={[styles.mockAmount, Typography.serif, Typography.tabular]}>
                      ₹4,250
                    </Text>
                    <View style={styles.mockDivider} />
                    <View style={styles.mockFooterRow}>
                      <Text style={styles.mockFooterKey}>Collection Rate</Text>
                      <Text style={styles.mockFooterVal}>98.4%</Text>
                    </View>
                    <View style={styles.mockProgressBg}>
                      <View style={[styles.mockProgressFill, { width: '92%' }]} />
                    </View>
                  </View>
                </View>
              )}

              {idx === 2 && (
                <View style={styles.mockCardWrap}>
                  <View style={styles.mockInvoiceCard}>
                    <View style={styles.mockCardHeader}>
                      <View style={[styles.mockIconIndigo, { backgroundColor: '#ECFDF5' }]}>
                        <Users size={20} color="#047857" />
                      </View>
                      <View style={[styles.mockPaidPill, { backgroundColor: '#EEF0FC' }]}>
                        <ShieldCheck size={12} color="#3B49DF" />
                        <Text style={[styles.mockPaidText, { color: '#3B49DF' }]}>
                          VERIFIED GATE
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.mockMicroLabel}>VISITOR ENTRY · JUST NOW</Text>
                    <Text style={[styles.mockVisitorName, Typography.serif]}>
                      Ramesh Sharma
                    </Text>
                    <Text style={styles.mockVisitorSub}>
                      Guest Visit · Wing A · Flat 402
                    </Text>
                    <View style={styles.mockDivider} />
                    <View style={styles.mockFooterRow}>
                      <Text style={styles.mockFooterKey}>24×7 Security Desk</Text>
                      <Text style={[styles.mockFooterVal, { color: '#047857' }]}>
                        Active
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </Animated.View>

            {/* Editorial Copy */}
            <View style={styles.copyBlock}>
              <Text style={styles.eyebrow}>{slide.eyebrow}</Text>
              <Text style={[styles.headline, Typography.serif]}>{slide.title}</Text>
              <Text style={styles.subcopy}>{slide.subtitle}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Controls */}
      <Animated.View entering={FadeInUp.delay(250).duration(500)} style={styles.bottomBar}>
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                activeIndex === i ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.86}
          style={styles.ctaBtn}
        >
          <Text style={styles.ctaText}>
            {activeIndex === SLIDES.length - 1 ? 'Get Started' : 'Continue'}
          </Text>
          <View style={styles.ctaIconCircle}>
            <ArrowRight size={18} color="#141413" strokeWidth={2.4} />
          </View>
        </TouchableOpacity>

        <Text style={styles.legalFoot}>
          Exclusive portal for registered society residents
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4EF',
  },
  ambientOrbTop: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(59, 73, 223, 0.05)',
    top: -120,
    right: -80,
  },
  ambientOrbSide: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(194, 65, 12, 0.04)',
    top: 220,
    left: -100,
  },
  topBar: {
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoFrame: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4DC',
    overflow: 'hidden',
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  logoImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  brandTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#141413',
    letterSpacing: 1.5,
  },
  brandSub: {
    fontSize: 10,
    fontWeight: '600',
    color: '#57534E',
    letterSpacing: 1.2,
    marginTop: 1,
  },
  skipBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4DC',
  },
  skipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#141413',
  },
  pager: {
    flex: 1,
  },
  slide: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    gap: 28,
  },
  visualContainer: {
    width: '100%',
    height: 290,
  },
  showcaseCard: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4DC',
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.08,
    shadowRadius: 28,
    elevation: 6,
  },
  showcaseImage: {
    width: '100%',
    height: '100%',
  },
  floatingTopPill: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(252,251,248,0.94)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#047857',
  },
  floatingTopText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#141413',
    letterSpacing: 0.2,
  },
  showcaseBottomMeta: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(252,251,248,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  metaChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#141413',
  },
  mockCardWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  mockInvoiceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E8E4DC',
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.06,
    shadowRadius: 28,
    elevation: 4,
  },
  mockCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  mockIconIndigo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EEF0FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mockPaidPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  mockPaidText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#047857',
    letterSpacing: 0.5,
  },
  mockMicroLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9C968E',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  mockAmount: {
    fontSize: 42,
    fontWeight: '700',
    color: '#141413',
    letterSpacing: -1,
  },
  mockVisitorName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#141413',
    letterSpacing: -0.5,
  },
  mockVisitorSub: {
    fontSize: 14,
    fontWeight: '500',
    color: '#57534E',
    marginTop: 4,
  },
  mockDivider: {
    height: 1,
    backgroundColor: '#F0EDE6',
    marginVertical: 18,
  },
  mockFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  mockFooterKey: {
    fontSize: 13,
    fontWeight: '600',
    color: '#57534E',
  },
  mockFooterVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#141413',
  },
  mockProgressBg: {
    height: 6,
    borderRadius: 99,
    backgroundColor: '#EFECE6',
    overflow: 'hidden',
  },
  mockProgressFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: '#3B49DF',
  },
  copyBlock: {
    gap: 10,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: '#3B49DF',
    letterSpacing: 1.6,
  },
  headline: {
    fontSize: 36,
    fontWeight: '700',
    color: '#141413',
    letterSpacing: -0.8,
    lineHeight: 42,
  },
  subcopy: {
    fontSize: 15,
    fontWeight: '400',
    color: '#57534E',
    lineHeight: 23,
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    gap: 18,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 24,
    backgroundColor: '#141413',
  },
  dotInactive: {
    width: 6,
    backgroundColor: '#D6D1C7',
  },
  ctaBtn: {
    height: 60,
    borderRadius: 18,
    backgroundColor: '#141413',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 24,
    paddingRight: 10,
    shadowColor: '#141413',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  ctaIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legalFoot: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9C968E',
    fontWeight: '500',
  },
});
