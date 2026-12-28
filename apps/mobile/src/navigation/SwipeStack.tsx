import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SwipeScreen } from '../screens/discovery/SwipeScreen';
import { ProfileDetailScreen } from '../screens/discovery/ProfileDetailScreen';
import { FiltersScreen } from '../screens/discovery/FiltersScreen';
import { MusicPickerScreen } from '../screens/discovery/MusicPickerScreen';
import type { DiscoveryStackParamList } from './discoveryTypes';

export type { DiscoveryStackParamList as SwipeStackParamList } from './discoveryTypes';

const Stack = createNativeStackNavigator<DiscoveryStackParamList>();

export function SwipeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SwipeHome" component={SwipeScreen} />
      <Stack.Screen name="ProfileDetail" component={ProfileDetailScreen} />
      <Stack.Screen name="Filters" component={FiltersScreen} />
      <Stack.Screen name="MusicPicker" component={MusicPickerScreen} />
    </Stack.Navigator>
  );
}
