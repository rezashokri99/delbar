import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../i18n/LocaleContext';
import { SwipeStack } from './SwipeStack';
import { LikesStack } from './LikesStack';
import { ExploreScreen } from '../screens/ExploreScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { MyProfileScreen } from '../screens/MyProfileScreen';
import { colors } from '../theme/tokens';

export type MainTabsParamList = {
  SwipeTab: undefined;
  LikesTab: undefined;
  ExploreTab: undefined;
  ChatTab: undefined;
  ProfileTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabsParamList>();

const ICONS: Record<keyof MainTabsParamList, React.ComponentProps<typeof Ionicons>['name']> = {
  SwipeTab: 'flame',
  LikesTab: 'heart',
  ExploreTab: 'compass',
  ChatTab: 'chatbubble-ellipses',
  ProfileTab: 'person-circle',
};

export function MainTabs() {
  const { t } = useLocale();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.pomegranate,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name as keyof MainTabsParamList]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="SwipeTab" component={SwipeStack} options={{ title: t.nav.swipe }} />
      <Tab.Screen name="LikesTab" component={LikesStack} options={{ title: t.nav.likes }} />
      <Tab.Screen name="ExploreTab" component={ExploreScreen} options={{ title: t.nav.explore }} />
      <Tab.Screen name="ChatTab" component={ChatScreen} options={{ title: t.nav.chat }} />
      <Tab.Screen name="ProfileTab" component={MyProfileScreen} options={{ title: t.nav.profile }} />
    </Tab.Navigator>
  );
}
