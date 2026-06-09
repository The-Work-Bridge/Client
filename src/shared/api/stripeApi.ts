import { apiClient } from '@/shared/api/apiClient';

export const stripeApi = {
  getStatus: async () => {
    const response = await apiClient.get('/api/stripe/connect/status');
    return response.data;
  },
  
  createOnboardingLink: async () => {
    const response = await apiClient.post<{ onboardingUrl: string }>('/api/stripe/connect/onboarding');
    return response.data;
  },

  syncStatus: async () => {
    const response = await apiClient.post('/api/stripe/connect/sync');
    return response.data;
  }
};