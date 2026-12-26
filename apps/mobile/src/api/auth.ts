import { apiClient } from './client';

export interface AuthResult {
  accessToken: string;
  isNewUser: boolean;
  userId: string;
}

export const authApi = {
  sendOtp: (phone: string) =>
    apiClient.post<{ sent: boolean; devCode?: string }>('/auth/otp/send', { phone }),

  verifyOtp: (phone: string, code: string) =>
    apiClient.post<AuthResult>('/auth/otp/verify', { phone, code }),

  loginWithTelegram: (payload: Record<string, unknown>) =>
    apiClient.post<AuthResult>('/auth/telegram', payload),
};
