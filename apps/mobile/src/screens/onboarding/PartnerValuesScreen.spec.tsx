import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { LocaleProvider } from '../../i18n/LocaleContext';
import { PartnerValuesScreen } from './PartnerValuesScreen';
import { onboardingApi } from '../../api/onboarding';

jest.mock('../../api/onboarding', () => ({
  onboardingApi: { savePartnerValues: jest.fn().mockResolvedValue({}) },
}));
jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return { ...actual, useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }) };
});

function renderScreen() {
  return render(
    <NavigationContainer>
      <LocaleProvider>
        <PartnerValuesScreen />
      </LocaleProvider>
    </NavigationContainer>,
  );
}

describe('PartnerValuesScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('keeps the continue button disabled until exactly 3 values are picked', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('ادامه').parent?.props.accessibilityState?.disabled).toBe(true);

    await fireEvent.press(getByText('کنجکاوی'));
    await fireEvent.press(getByText('اعتمادبه‌نفس'));
    await waitFor(() => {
      expect(getByText('ادامه').parent?.props.accessibilityState?.disabled).toBe(true);
    });

    await fireEvent.press(getByText('شوخ‌طبعی'));
    await waitFor(() => {
      expect(getByText('ادامه').parent?.props.accessibilityState?.disabled).toBe(false);
    });
  });

  it('ignores a 4th selection once 3 are already picked, but allows swapping via deselect', async () => {
    const { getByText } = await renderScreen();
    await fireEvent.press(getByText('کنجکاوی'));
    await fireEvent.press(getByText('اعتمادبه‌نفس'));
    await fireEvent.press(getByText('شوخ‌طبعی'));
    await fireEvent.press(getByText('سخاوت')); // 4th — should be a no-op

    await waitFor(() => {
      expect(getByText('۳/۳ انتخاب شده')).toBeTruthy();
    });

    await fireEvent.press(getByText('کنجکاوی')); // deselect one
    await waitFor(() => {
      expect(getByText('۲/۳ انتخاب شده')).toBeTruthy();
    });
  });

  it('submits exactly the 3 selected values', async () => {
    const { getByText } = await renderScreen();
    await fireEvent.press(getByText('کنجکاوی'));
    await fireEvent.press(getByText('اعتمادبه‌نفس'));
    await fireEvent.press(getByText('شوخ‌طبعی'));
    await fireEvent.press(getByText('ادامه'));

    await waitFor(() => {
      expect(onboardingApi.savePartnerValues).toHaveBeenCalledWith(['curiosity', 'confidence', 'humor']);
    });
  });
});
