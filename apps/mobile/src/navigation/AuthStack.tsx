import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { OtpScreen } from '../screens/auth/OtpScreen';

export type AuthStackParamList = {
  Login: undefined;
  /**
   * devCode: only present while no real SMS vendor is configured on the
   * backend (see OtpSendResult.devCode) — lets the OTP screen auto-fill
   * the code instead of the user needing a real text message. Remove once
   * a real vendor is wired up; the backend will simply stop sending it.
   */
  Otp: { phone: string; devCode?: string };
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Otp" component={OtpScreen} />
    </Stack.Navigator>
  );
}
