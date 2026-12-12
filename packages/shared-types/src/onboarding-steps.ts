/**
 * Canonical onboarding step order — single source of truth for both the
 * API's OnboardingProgress tracking and the mobile wizard's navigation,
 * so the two can never drift out of sync on "what comes next."
 */
export const ONBOARDING_STEPS = [
  'name',
  'birthday',
  'notifications',
  'location',
  'gender',
  'height',
  'goals',
  'partner-values',
  'education',
  'job',
  'interests',
  'photos',
  'prompts',
  'voice-prompt',
  'verification',
  'review',
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export function nextOnboardingStep(current: OnboardingStep): OnboardingStep | null {
  const idx = ONBOARDING_STEPS.indexOf(current);
  if (idx === -1 || idx === ONBOARDING_STEPS.length - 1) return null;
  return ONBOARDING_STEPS[idx + 1];
}

export function onboardingStepIndex(step: OnboardingStep): number {
  return ONBOARDING_STEPS.indexOf(step);
}
