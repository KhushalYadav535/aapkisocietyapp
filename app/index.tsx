import { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Image, StatusBar, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  withRepeat,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import { useAuthStore } from '../store/authStore';

const { width, height } = Dimensions.get('window');

// Premium moody architectural image from Unsplash
const BG_IMAGE = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1000&auto=format&fit=crop';

export default function LandingScreen() {
  const { isAuthenticated, isLoading } = useAuthStore();

  const logoTranslateY = useSharedValue(-height * 0.5); // Start high up in the sky
  const logoScale = useSharedValue(0.5);
  const logoOpacity = useSharedValue(0);
  const bgScale = useSharedValue(1);

  useEffect(() => {
    // Cinematic slow-zoom background (Ken Burns effect)
    bgScale.value = withRepeat(
      withTiming(1.15, { duration: 25000 }),
      -1,
      true
    );

    // 1. The Logo Drop Animation (Falls onto the building with a heavy bounce)
    logoTranslateY.value = withDelay(
      400, 
      withSpring(0, { 
        damping: 10,     // Determines how quickly the bounce stops
        stiffness: 90,   // Determines the speed/heaviness of the drop
        mass: 1.5        // Gives it a sense of heavy weight hitting the building
      })
    );
    logoOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    logoScale.value = withDelay(400, withSpring(1, { damping: 12, stiffness: 100 }));
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.replace('/(tabs)');
      }
    }
  }, [isAuthenticated, isLoading]);

  const logoAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: logoTranslateY.value },
      { scale: logoScale.value }
    ],
    opacity: logoOpacity.value,
  }));

  const bgAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bgScale.value }],
  }));

  return (
    <View style={styles.container}>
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
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Main Content */}
      <View style={styles.content}>
        
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <Animated.View style={[styles.ringOuter, logoAnimStyle]}>
            <View style={styles.ringInner}>
              <View style={styles.logoContainer}>
                <Image source={require('../assets/images/aapp.jpeg')} style={styles.logoImage} />
              </View>
            </View>
          </Animated.View>

          {/* Cinematic Texts appear AFTER the logo hits the ground */}
          <Animated.Text entering={FadeIn.delay(1400).duration(1000)} style={styles.welcomeText}>
            WELCOME TO
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(1800).duration(1200).springify().damping(14)} style={styles.brandName}>
            AAPKI SOCIETY
          </Animated.Text>
          <Animated.Text entering={FadeIn.delay(2400).duration(1200)} style={styles.tagline}>
            ELEVATE YOUR LIVING EXPERIENCE
          </Animated.Text>
        </View>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          
          {/* Feature Pills */}
          <Animated.View entering={FadeInDown.delay(2800).duration(1000)} style={styles.features}>
            {[
              { text: 'Seamless Billing' },
              { text: 'Smart Security' },
              { text: 'Community Hub' },
            ].map((f, i) => (
              <Animated.View
                key={i}
                entering={FadeInDown.delay(2800 + i * 200).duration(800)}
                style={styles.featurePill}
              >
                <Text style={styles.featureText}>{f.text}</Text>
              </Animated.View>
            ))}
          </Animated.View>

          {/* CTA Button */}
          <Animated.View entering={FadeInDown.delay(3600).duration(1000)} style={styles.ctaSection}>
            <TouchableOpacity onPress={() => router.push('/login')} activeOpacity={0.8} style={{ width: '100%' }}>
              <LinearGradient
                colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.02)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.ctaButton}
              >
                <Text style={styles.ctaButtonText}>Sign In to Portal</Text>
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.footerText}>
              Exclusive Access for Registered Residents
            </Text>
          </Animated.View>

        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 120,
    paddingBottom: 50,
    paddingHorizontal: 24,
    zIndex: 1,
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 10,
  },
  ringOuter: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  ringInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#FFF',
    shadowOpacity: 0.3,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  welcomeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 6,
    marginBottom: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  brandName: {
    fontSize: 26,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 9,
    marginBottom: 16,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  tagline: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    letterSpacing: 4,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    gap: 36,
  },
  features: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  featurePill: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  featureText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  ctaSection: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  ctaButton: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  ctaButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  footerText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    textAlign: 'center',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});
