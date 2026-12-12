import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { LocaleProvider } from '../../i18n/LocaleContext';
import { LoginScreen } from './LoginScreen';
import { authApi } from '../../api/auth';

jest.mock('../../api/auth', () => ({
  authApi: { sendOtp: jest.fn().mockResolvedValue({ data: { sent: true } }) },
}));

function renderLogin() {
  return render(
    <NavigationContainer>
      <LocaleProvider>
        <LoginScreen />
      </LocaleProvider>
    </NavigationContainer>,
  );
}

describe('LoginScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('disables the send-code button until enough digits are entered', async () => {
    const { getByText } = await renderLogin();
    expect(getByText('ارسال کد').parent?.props.accessibilityState?.disabled).toBe(true);
  });

  it('enables the button and sends a normalized E.164 phone number on submit', async () => {
    const { getByPlaceholderText, getByText } = await renderLogin();

    await fireEvent.changeText(getByPlaceholderText('09123456789'), '0912 111 2233');

    await waitFor(() => {
      expect(getByText('ارسال کد').parent?.props.accessibilityState?.disabled).toBe(false);
    });

    await fireEvent.press(getByText('ارسال کد'));

    await waitFor(() => {
      expect(authApi.sendOtp).toHaveBeenCalledWith('+989121112233');
    });
  });
});
