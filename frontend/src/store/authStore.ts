import { create } from 'zustand';
import type { User } from '../types';
import { mockUsers } from '../data/mockData';

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  switchUser: (userId: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: null,
  isAuthenticated: false,
  login: async (email: string, _password: string) => {
    await new Promise(r => setTimeout(r, 800));
    const user = mockUsers.find(u => u.email === email) || mockUsers[0];
    set({ currentUser: user, isAuthenticated: true });
  },
  logout: () => set({ currentUser: null, isAuthenticated: false }),
  switchUser: (userId: string) => {
    const user = mockUsers.find(u => u.id === userId);
    if (user) set({ currentUser: user });
  },
}));
