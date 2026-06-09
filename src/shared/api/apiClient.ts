import type { OrderResponse, UserResponse } from '@/entities/order/model/types';
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});


apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('workbridge_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('workbridge_token');
      window.location.href = '/login'; 
    }
    return Promise.reject(error);
  }
);

export const orderApi = {
  searchOrders: async (
      query: string = '', 
      page: number = 0, 
      size: number = 20,
      filters?: { minPrice?: number; maxPrice?: number }, 
      sort?: string                                       
    ) => {
     
      const payload: any = { 
        query: query, 
        orderType: 'OFFER' 
      };

      if (filters?.minPrice) payload.minPrice = filters.minPrice;
      if (filters?.maxPrice) payload.maxPrice = filters.maxPrice;

      let url = `/order/search?page=${page}&size=${size}`;
      if (sort) url += `&sort=${sort}`;

      
      const response = await apiClient.post(url, payload);
      return response.data;
    },

  getOrderById: async (id: number) => {
  
    const response = await apiClient.get<OrderResponse>(`/order/${id}`);
    return response.data;
  },
 
};

export const userApi = {
  getUserById: async (id: number) => {
    
    const response = await apiClient.get<UserResponse>(`/user/${id}`);
    return response.data;
  }
};
export const proposalApi = {

  createProposal: async (orderId: number, message: string) => {
    const response = await apiClient.post('/proposals', {
      orderId: orderId,
      message: message
    });
    return response.data; 
  }
};