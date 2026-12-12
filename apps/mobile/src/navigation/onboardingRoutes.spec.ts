import { ONBOARDING_STEPS } from '@app/shared-types';
import { STEP_TO_ROUTE, progressFor } from './onboardingRoutes';

describe('STEP_TO_ROUTE', () => {
  it('maps every onboarding step to a route name', () => {
    for (const step of ONBOARDING_STEPS) {
      expect(STEP_TO_ROUTE[step]).toBeTruthy();
    }
  });

  it('maps the first and last steps to the expected screens', () => {
    expect(STEP_TO_ROUTE['name']).toBe('Name');
    expect(STEP_TO_ROUTE['review']).toBe('Review');
  });
});

describe('progressFor', () => {
  it('returns a small fraction for the first step', () => {
    expect(progressFor('name')).toBeCloseTo(1 / ONBOARDING_STEPS.length);
  });

  it('returns 1 for the last step', () => {
    expect(progressFor('review')).toBe(1);
  });

  it('increases monotonically through the step order', () => {
    const values = ONBOARDING_STEPS.map(progressFor);
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThan(values[i - 1]);
    }
  });
});
