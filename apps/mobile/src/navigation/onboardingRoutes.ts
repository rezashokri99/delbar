import { ONBOARDING_STEPS, type OnboardingStep } from '@app/shared-types';

/** Screen route name for each data-collection step, plus the purely
 * decorative interstitials that sit between some of them (not tracked in
 * OnboardingProgress since they collect no data — see onboarding.service.ts). */
export type OnboardingRouteName =
  | 'Glimpse1'
  | 'Glimpse2'
  | 'Name'
  | 'Birthday'
  | 'Connect'
  | 'Notifications'
  | 'Location'
  | 'Gender'
  | 'Height'
  | 'Goals'
  | 'PartnerValues'
  | 'NextDetails'
  | 'Education'
  | 'Job'
  | 'Interests'
  | 'PhotosIntro'
  | 'Photos'
  | 'Prompts'
  | 'VoicePrompt'
  | 'VerificationIntro'
  | 'VerificationCamera'
  | 'Review';

export const STEP_TO_ROUTE: Record<OnboardingStep, OnboardingRouteName> = {
  name: 'Name',
  birthday: 'Birthday',
  notifications: 'Notifications',
  location: 'Location',
  gender: 'Gender',
  height: 'Height',
  goals: 'Goals',
  'partner-values': 'PartnerValues',
  education: 'Education',
  job: 'Job',
  interests: 'Interests',
  photos: 'Photos',
  prompts: 'Prompts',
  'voice-prompt': 'VoicePrompt',
  verification: 'VerificationIntro',
  review: 'Review',
};

const TOTAL_STEPS = ONBOARDING_STEPS.length;

export function progressFor(step: OnboardingStep): number {
  return (ONBOARDING_STEPS.indexOf(step) + 1) / TOTAL_STEPS;
}
