
import { apiClient } from "@/shared/api/apiClient";

export const paymentApi = {

  processPayment: async (paymentId: number) => {
    const response = await apiClient.post<{ paymentIntentId: string; clientSecret: string }>(
      '/payments/process', 
      paymentId, 
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response.data;
  }
};