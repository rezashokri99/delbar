import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { OnboardingRouteName } from './onboardingRoutes';
import {
  Glimpse1Screen,
  Glimpse2Screen,
  ConnectScreen,
  NextDetailsScreen,
  PhotosIntroScreen,
} from '../screens/onboarding/InterstitialScreens';
import { NameScreen } from '../screens/onboarding/NameScreen';
import { BirthdayScreen } from '../screens/onboarding/BirthdayScreen';
import { NotificationsScreen } from '../screens/onboarding/NotificationsScreen';
import { LocationScreen } from '../screens/onboarding/LocationScreen';
import { GenderScreen } from '../screens/onboarding/GenderScreen';
import { HeightScreen } from '../screens/onboarding/HeightScreen';
import { GoalsScreen } from '../screens/onboarding/GoalsScreen';
import { PartnerValuesScreen } from '../screens/onboarding/PartnerValuesScreen';
import { EducationScreen } from '../screens/onboarding/EducationScreen';
import { JobScreen } from '../screens/onboarding/JobScreen';
import { InterestsScreen } from '../screens/onboarding/InterestsScreen';
import { PhotosScreen } from '../screens/onboarding/PhotosScreen';
import { PromptsScreen } from '../screens/onboarding/PromptsScreen';
import { VoicePromptScreen } from '../screens/onboarding/VoicePromptScreen';
import { VerificationIntroScreen } from '../screens/onboarding/VerificationIntroScreen';
import { VerificationCameraScreen } from '../screens/onboarding/VerificationCameraScreen';
import { ReviewScreen } from '../screens/onboarding/ReviewScreen';

export type OnboardingStackParamList = Record<OnboardingRouteName, undefined | { status: string }>;

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export function OnboardingStack({ initialRouteName }: { initialRouteName: OnboardingRouteName }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRouteName}>
      <Stack.Screen name="Glimpse1" component={Glimpse1Screen} />
      <Stack.Screen name="Glimpse2" component={Glimpse2Screen} />
      <Stack.Screen name="Name" component={NameScreen} />
      <Stack.Screen name="Birthday" component={BirthdayScreen} />
      <Stack.Screen name="Connect" component={ConnectScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Location" component={LocationScreen} />
      <Stack.Screen name="Gender" component={GenderScreen} />
      <Stack.Screen name="Height" component={HeightScreen} />
      <Stack.Screen name="Goals" component={GoalsScreen} />
      <Stack.Screen name="PartnerValues" component={PartnerValuesScreen} />
      <Stack.Screen name="NextDetails" component={NextDetailsScreen} />
      <Stack.Screen name="Education" component={EducationScreen} />
      <Stack.Screen name="Job" component={JobScreen} />
      <Stack.Screen name="Interests" component={InterestsScreen} />
      <Stack.Screen name="PhotosIntro" component={PhotosIntroScreen} />
      <Stack.Screen name="Photos" component={PhotosScreen} />
      <Stack.Screen name="Prompts" component={PromptsScreen} />
      <Stack.Screen name="VoicePrompt" component={VoicePromptScreen} />
      <Stack.Screen name="VerificationIntro" component={VerificationIntroScreen} />
      <Stack.Screen name="VerificationCamera" component={VerificationCameraScreen} />
      <Stack.Screen name="Review" component={ReviewScreen} />
    </Stack.Navigator>
  );
}
