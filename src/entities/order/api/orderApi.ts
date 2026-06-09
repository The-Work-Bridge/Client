
import { apiClient } from "@/shared/api/apiClient";
import type { PageOrderResponse, OrderResponse } from "../model/types";

export interface OrderSearchFilters {
  minPrice?: number;
  maxPrice?: number;
  minDeadline?: string;
  maxDeadline?: string;
  status?: string;
  orderType?: string;
  skills?: { skillId: number, minLevel?: number, maxLevel?: number }[];
  customerId?: number;
  freelancerId?: number;
}

export const orderApi = {
  searchOrders: async (
    query: string = '', 
    page: number = 0, 
    size: number = 20,
    filters?: OrderSearchFilters,
    sort?: string
  ) => {
    
    const payload: any = { 
      query: query 
    };

    if (filters?.minPrice) payload.minPrice = filters.minPrice;
    if (filters?.maxPrice) payload.maxPrice = filters.maxPrice;
    if (filters?.minDeadline) payload.minDeadline = filters.minDeadline;
    if (filters?.maxDeadline) payload.maxDeadline = filters.maxDeadline;
    if (filters?.status) payload.status = filters.status;
    if (filters?.orderType) payload.orderType = filters.orderType;
    if (filters?.customerId) payload.customerId = filters.customerId;
    if (filters?.freelancerId) payload.freelancerId = filters.freelancerId;
    
    if (filters?.skills && filters.skills.length > 0) {
      payload.skills = filters.skills;
    }

    let url = `/order/search?page=${page}&size=${size}`;
    if (sort) url += `&sort=${sort}`;

    const response = await apiClient.post<PageOrderResponse>(url, payload);
    return response.data;
  },
  
  getOrderById: async (id: number) => {
    const response = await apiClient.get<OrderResponse>(`/order/${id}`);
    return response.data;
  },

  createOrder: async (data: any) => {
    const response = await apiClient.post<OrderResponse>('/order/create', data);
    return response.data;
  },


  confirmOrderReady: async (orderId: number) => {
    const response = await apiClient.post(`/order/${orderId}/confirm-ready`);
    return response.data;
  },

  completeOrderAndTransfer: async (orderId: number) => {
    const response = await apiClient.post(`/order/${orderId}/complete-and-transfer`);
    return response.data;
  },

  createReview: async (reviewData: { orderId: number; comment: string; rating: number }) => {
    const response = await apiClient.post(`/order/review`, reviewData);
    return response.data;
  },

  deleteOrder: async (orderId: number) => {
    const response = await apiClient.delete(`/order`, { params: { orderId } });
    return response.data;
  }
};


export const skillApi = {
  searchSkills: async (query: string) => {
    const response = await apiClient.get('/skill');
    const allSkills = response.data; 
    const lowerQuery = query.toLowerCase();
    
    return allSkills.filter((skill: any) => 
      skill.skillName && skill.skillName.toLowerCase().includes(lowerQuery)
    );
  }
};