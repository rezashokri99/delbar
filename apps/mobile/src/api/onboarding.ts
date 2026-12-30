import { apiClient } from './client';

export interface OnboardingProgress {
  currentStep: string;
  completedSteps: string[];
}

export interface LocationSearchResult {
  label: string;
  city: string;
  latitude: number;
  longitude: number;
}

export interface FullProfile {
  firstName: string | null;
  bio: string | null;
  smoking: string | null;
  wantsKids: string | null;
  languages: string[];
  interests: string[];
  photos: Array<{ id: string; url: string; position: number; isPrimary: boolean }>;
  completionPercent: number;
}

export interface LocalFile {
  uri: string;
  name: string;
  type: string;
}

function fileToFormValue(file: LocalFile): any {
  // Web (Expo web / Playwright testing) needs a real Blob; native needs the
  // { uri, name, type } shape. `uri` starting with "blob:"/"data:" signals
  // we already have a browser File/Blob reference stashed on the object.
  return file as any;
}

export const onboardingApi = {
  getProgress: () => apiClient.get<OnboardingProgress & { id: string; userId: string }>('/onboarding/progress'),
  getProfile: () => apiClient.get<FullProfile>('/onboarding/profile'),

  saveName: (firstName: string, lastName?: string) =>
    apiClient.put('/onboarding/name', { firstName, lastName }),

  saveBirthday: (year: number, month: number, day: number, calendar: 'jalali' | 'gregorian') =>
    apiClient.put<{ age: number }>('/onboarding/birthday', { year, month, day, calendar }),

  acknowledgeNotifications: (pushOptIn: boolean) =>
    apiClient.put('/onboarding/notifications', { pushOptIn }),

  saveLocation: (city: string, neighborhood?: string, latitude?: number, longitude?: number) =>
    apiClient.put('/onboarding/location', { city, neighborhood, latitude, longitude }),

  searchLocations: (query: string) =>
    apiClient.get<LocationSearchResult[]>('/onboarding/location/search', { params: { q: query } }),

  saveGender: (gender: 'male' | 'female', seekingGender: ('male' | 'female')[]) =>
    apiClient.put('/onboarding/gender', { gender, seekingGender }),

  saveHeight: (heightCm: number) => apiClient.put('/onboarding/height', { heightCm }),

  saveGoals: (relationshipGoal: string, visible: boolean, note?: string) =>
    apiClient.put('/onboarding/goals', { relationshipGoal, visible, note }),

  savePartnerValues: (values: string[]) => apiClient.put('/onboarding/partner-values', { values }),

  saveEducation: (data: {
    universityName?: string;
    universityVisible: boolean;
    degreeLevel?: string;
    degreeLevelVisible: boolean;
  }) => apiClient.put('/onboarding/education', data),

  saveJob: (data: {
    workplace?: string;
    workplaceVisible: boolean;
    jobTitle?: string;
    jobTitleVisible: boolean;
  }) => apiClient.put('/onboarding/job', data),

  saveInterests: (interests: string[]) => apiClient.put('/onboarding/interests', { interests }),

  saveLifestyle: (data: { smoking?: string; wantsKids?: string; languages?: string[] }) =>
    apiClient.put('/onboarding/lifestyle', data),

  saveBio: (bio: string) => apiClient.put('/onboarding/bio', { bio }),

  reorderPhotos: (orderedPhotoIds: string[]) =>
    apiClient.put('/onboarding/photos/order', { orderedPhotoIds }),

  uploadPhoto: (file: LocalFile, position: number) => {
    const form = new FormData();
    form.append('photo', fileToFormValue(file));
    return apiClient.post(`/onboarding/photos?position=${position}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  deletePhoto: (id: string) => apiClient.delete(`/onboarding/photos/${id}`),

  savePrompts: (prompts: { category: string; promptId: string; answerText: string }[]) =>
    apiClient.put('/onboarding/prompts', { prompts }),

  saveVoicePrompt: (file: LocalFile, promptId: string, durationSeconds: number, visibility: 'public' | 'matches_only') => {
    const form = new FormData();
    form.append('audio', fileToFormValue(file));
    form.append('promptId', promptId);
    form.append('durationSeconds', String(durationSeconds));
    form.append('visibility', visibility);
    return apiClient.post('/onboarding/voice-prompt', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  skipVoicePrompt: () => apiClient.post('/onboarding/voice-prompt/skip'),

  submitVerification: (selfies: LocalFile[]) => {
    const form = new FormData();
    selfies.forEach((file) => form.append('selfies', fileToFormValue(file)));
    return apiClient.post<{ status: string }>('/onboarding/verification/selfies', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getVerificationStatus: () =>
    apiClient.get<{ userStatus: string; attemptStatus: string | null }>('/onboarding/verification/status'),
};
