import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Home,
  ReceiptText,
  MessageSquareWarning,
  Bell,
  User,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

function TabIcon({
  Icon,
  label,
  focused,
  activeBg,
  activeText,
  inactiveColor,
}: {
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  label: string;
  focused: boolean;
  activeBg: string;
  activeText: string;
  inactiveColor: string;
}) {
  return (
    <View style={tabStyles.iconWrap}>
      <View
        style={[
          tabStyles.pill,
          focused
            ? { backgroundColor: activeBg }
            : { backgroundColor: 'transparent' },
        ]}
      >
        <Icon
          size={19}
          color={focused ? activeText : inactiveColor}
          strokeWidth={focused ? 2.3 : 1.9}
        />
      </View>
      <Text
        style={[
          tabStyles.label,
          {
            color: focused ? activeBg : inactiveColor,
            fontWeight: focused ? '800' : '600',
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minWidth: 56,
  },
  pill: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.1,
  },
});

export default function TabsLayout() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const isDark = theme === 'dark';

  const activeBg = isDark ? colors.primary : '#141413';
  const activeText = '#FFFFFF';

  return (
    <Tabs
      screenListeners={{
        tabPress: () => {
          Haptics.selectionAsync();
        },
      }}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: Platform.OS === 'ios' ? 22 : 14,
          backgroundColor: isDark ? 'rgba(17, 24, 39, 0.96)' : 'rgba(255, 255, 255, 0.97)',
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: isDark ? '#1F2937' : '#E8E4DC',
          borderTopColor: isDark ? '#1F2937' : '#E8E4DC',
          borderRadius: 26,
          height: 68,
          paddingBottom: 6,
          paddingTop: 6,
          paddingHorizontal: 6,
          shadowColor: '#141413',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: isDark ? 0.35 : 0.1,
          shadowRadius: 24,
          elevation: 12,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={Home}
              label="Home"
              focused={focused}
              activeBg={activeBg}
              activeText={activeText}
              inactiveColor={colors.tabIconDefault}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="billing"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={ReceiptText}
              label="Billing"
              focused={focused}
              activeBg={activeBg}
              activeText={activeText}
              inactiveColor={colors.tabIconDefault}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="complaints"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={MessageSquareWarning}
              label="Issues"
              focused={focused}
              activeBg={activeBg}
              activeText={activeText}
              inactiveColor={colors.tabIconDefault}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="notices"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={Bell}
              label="Notices"
              focused={focused}
              activeBg={activeBg}
              activeText={activeText}
              inactiveColor={colors.tabIconDefault}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={User}
              label="Profile"
              focused={focused}
              activeBg={activeBg}
              activeText={activeText}
              inactiveColor={colors.tabIconDefault}
            />
          ),
        }}
      />
    </Tabs>
  );
}
