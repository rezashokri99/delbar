import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LikesScreen } from '../screens/discovery/LikesScreen';
import { ProfileDetailScreen } from '../screens/discovery/ProfileDetailScreen';
import type { DiscoveryStackParamList } from './discoveryTypes';

const Stack = createNativeStackNavigator<DiscoveryStackParamList>();

export function LikesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="LikesHome">
      <Stack.Screen name="LikesHome" component={LikesScreen} />
      <Stack.Screen name="ProfileDetail" component={ProfileDetailScreen} />
    </Stack.Navigator>
  );
}
