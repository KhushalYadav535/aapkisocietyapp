import { Tabs, router, Redirect } from 'expo-router';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';

function TabIcon({ icon, label, focused, color }: { icon: string; label: string; focused: boolean; color: string }) {
  return (
    <View style={tabStyles.iconWrap}>
      {focused ? (
        <LinearGradient
          colors={['#5B4FE9', '#8B5CF6']}
          style={tabStyles.activeContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={tabStyles.activeIcon}>{icon}</Text>
        </LinearGradient>
      ) : (
        <View style={tabStyles.inactiveContainer}>
          <Text style={tabStyles.inactiveIcon}>{icon}</Text>
        </View>
      )}
      <Text style={[tabStyles.label, { color: focused ? '#5B4FE9' : '#94A3B8' }]}>{label}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
    gap: 3,
    minWidth: 56,
  },
  activeContainer: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inactiveContainer: {
    width: 44,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIcon: { fontSize: 16 },
  inactiveIcon: { fontSize: 18 },
  label: { fontSize: 10, fontWeight: '600', letterSpacing: 0.1 },
});

export default function TabsLayout() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const { theme } = useThemeStore();
  const colors = Colors[theme];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 72,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          paddingTop: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 16,
          elevation: 12,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon icon="⌂" label="Home" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="billing"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon icon="₹" label="Billing" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="complaints"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon icon="!" label="Issues" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="notices"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon icon="◉" label="Notices" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon icon="◎" label="Profile" focused={focused} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
