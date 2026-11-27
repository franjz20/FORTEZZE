import { create } from 'zustand';
import { api } from '../lib/api';

interface AuthState {
  token: string | null;
  login: (user: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuth = create<AuthState>((set, get) => ({
  token: localStorage.getItem('fortezze_token'),
  login: async (user, password) => {
    const res = await api.post<{ accessToken: string }>('/auth/login', { user, password });
    localStorage.setItem('fortezze_token', res.accessToken);
    set({ token: res.accessToken });
  },
  logout: () => {
    localStorage.removeItem('fortezze_token');
    set({ token: null });
  },
  isAuthenticated: () => !!get().token,
}));
