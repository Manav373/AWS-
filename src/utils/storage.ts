import { User } from '../types';

const STORAGE_KEYS = {
  USER: 'clinic_user',
  APPOINTMENTS: 'clinic_appointments',
  NOTIFICATIONS: 'clinic_notifications',
  CHAT_HISTORY: 'clinic_chat_history',
};

export const storage = {
  getUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },
  
  setUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  },

  get: <T>(key: string): T | null => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  },

  set: <T>(key: string, value: T) => {
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove: (key: string) => {
    localStorage.removeItem(key);
  },

  keys: STORAGE_KEYS,
};
