import { create } from 'zustand';

interface AuthState {
  token: string | null;
  userId: number | null;
  email: string | null;
  avatarUrl: string | null; // 👈 Додали аватарку
  setAuth: (token: string, userId: number, email: string) => void;
  setAvatarUrl: (url: string | null) => void; 
  logout: () => void;
  isAuthenticated: boolean;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('workbridge_token'),
  userId: localStorage.getItem('workbridge_userId') ? Number(localStorage.getItem('workbridge_userId')) : null,
  email: localStorage.getItem('workbridge_email'),
  avatarUrl: localStorage.getItem('workbridge_avatar') || null,
  isAuthenticated: !!localStorage.getItem('workbridge_token'),

  setAuth: (token, userId, email) => {
    localStorage.setItem('workbridge_token', token);
    localStorage.setItem('workbridge_userId', String(userId));
    localStorage.setItem('workbridge_email', email);
    set({ token, userId, email, isAuthenticated: true });
  },

  setAvatarUrl: (url) => {
    if (url) {
      localStorage.setItem('workbridge_avatar', url);
    } else {
      localStorage.removeItem('workbridge_avatar');
    }
    set({ avatarUrl: url });
  },

  logout: () => {
    localStorage.removeItem('workbridge_token');
    localStorage.removeItem('workbridge_userId');
    localStorage.removeItem('workbridge_email');
    localStorage.removeItem('workbridge_avatar');
    set({ token: null, userId: null, email: null, avatarUrl: null, isAuthenticated: false });
  },
}));