import { apiClient } from '@/shared/api/apiClient';

export interface FileEntityResponse {
  id: number;
  storageKey: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  confirmed: boolean;
}

export const fileApi = {
  uploadFile: async (file: File): Promise<FileEntityResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post<FileEntityResponse>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  getDownloadUrl: async (key: string) => {
    const response = await apiClient.get(`/files/download-url?key=${key}`);
    return response.data.downloadUrl;
  }
};

export const chatApi = {
  getHistory: async (orderId: number, page: number = 0, size: number = 50) => {
    const response = await apiClient.get(`/chat/order/${orderId}/messages?page=${page}&size=${size}`);
    return response.data;
  }
};