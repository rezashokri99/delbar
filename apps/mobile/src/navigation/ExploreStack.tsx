import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ExploreScreen } from '../screens/ExploreScreen';
import { ProfileDetailScreen } from '../screens/discovery/ProfileDetailScreen';
import type { DiscoveryStackParamList } from './discoveryTypes';

const Stack = createNativeStackNavigator<DiscoveryStackParamList>();

export function ExploreStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="ExploreHome">
      <Stack.Screen name="ExploreHome" component={ExploreScreen} />
      <Stack.Screen name="ProfileDetail" component={ProfileDetailScreen} />
    </Stack.Navigator>
  );
}
