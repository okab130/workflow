import { create } from 'zustand';
import type { Notification } from '../types';
import { mockNotifications } from '../data/mockData';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (n: Omit<Notification, 'id' | 'createdAt'>) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: mockNotifications,
  unreadCount: mockNotifications.filter(n => !n.isRead).length,
  markAsRead: (id: string) =>
    set(state => {
      const notifications = state.notifications.map(n =>
        n.id === id ? { ...n, isRead: true } : n
      );
      return { notifications, unreadCount: notifications.filter(n => !n.isRead).length };
    }),
  markAllAsRead: () =>
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),
  addNotification: (n) =>
    set(state => {
      const newNotification: Notification = {
        ...n,
        id: `n${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      const notifications = [newNotification, ...state.notifications];
      return { notifications, unreadCount: notifications.filter(x => !x.isRead).length };
    }),
}));
