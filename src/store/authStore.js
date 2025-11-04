
import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  isLoggedIn: false,
  user: null,
  login: (token, userData) => {
    localStorage.setItem('accessToken', token);
    set({ isLoggedIn: true, user: userData });
  },
  logout: () => {
    localStorage.removeItem('accessToken');
    set({ isLoggedIn: false, user: null });
  },
  initialize: () => {
    // Check localStorage on app load
    if (typeof window !== 'undefined' && localStorage.getItem('accessToken')) {
        // Here you would typically validate the token or fetch the user profile
        // For simplicity, we assume if the token exists, they are logged in.
        set({ isLoggedIn: true }); 
    }
  }
}));