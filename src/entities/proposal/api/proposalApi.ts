import { apiClient } from "@/shared/api/apiClient";

export const proposalApi = {
  createProposal: async (orderId: number, message: string) => {
    const response = await apiClient.post('/proposals', { orderId, message });
    return response.data;
  },
 
  acceptProposal: async (proposalId: number): Promise<number> => {
    const response = await apiClient.post<number>(`/proposals/${proposalId}/accept`);
    return response.data;
  },

  getByOrder: async (orderId: number) => {
    const response = await apiClient.get<any[]>(`/proposals/order/${orderId}`);
    return response.data;
  }
};