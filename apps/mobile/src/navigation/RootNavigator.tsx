import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/authStore';
import { onboardingApi } from '../api/onboarding';
import { AuthStack } from './AuthStack';
import { OnboardingStack } from './OnboardingStack';
import { HomeScreen } from '../screens/HomeScreen';
import { STEP_TO_ROUTE, type OnboardingRouteName } from './onboardingRoutes';
import type { OnboardingStep } from '@app/shared-types';
import { colors } from '../theme/tokens';

const RootStack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background },
};

export function RootNavigator() {
  const { token, hydrated, hydrate } = useAuthStore();
  const [resolvedOnboardingRoute, setResolvedOnboardingRoute] = useState<OnboardingRouteName | 'Home' | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!token) {
      setResolvedOnboardingRoute(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const verification = await onboardingApi.getVerificationStatus();
        if (verification.data.userStatus === 'active') {
          if (!cancelled) setResolvedOnboardingRoute('Home');
          return;
        }
        const { data } = await onboardingApi.getProgress();
        const step = data.currentStep as OnboardingStep;
        const isBrandNew = data.completedSteps.length === 0 && step === 'name';
        if (!cancelled) {
          setResolvedOnboardingRoute(isBrandNew ? 'Glimpse1' : STEP_TO_ROUTE[step]);
        }
      } catch {
        if (!cancelled) setResolvedOnboardingRoute('Glimpse1');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!hydrated || (token && !resolvedOnboardingRoute)) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.pomegranate} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!token ? (
          <RootStack.Screen name="Auth" component={AuthStack} />
        ) : resolvedOnboardingRoute === 'Home' ? (
          <RootStack.Screen name="Home" component={HomeScreen} />
        ) : (
          <RootStack.Screen name="Onboarding">
            {() => <OnboardingStack initialRouteName={resolvedOnboardingRoute as OnboardingRouteName} />}
          </RootStack.Screen>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
