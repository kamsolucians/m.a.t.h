import { create } from 'zustand';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  fetchNotifications: async () => {
    try {
      const res = await fetch('https://backend.youware.com/api/notifications');
      if (res.ok) {
        const data = await res.json();
        // Map snake_case to camelCase
        const notifications = data.map((n: any) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          type: n.type,
          isRead: !!n.is_read,
          link: n.link,
          createdAt: n.created_at
        }));
        set({ 
          notifications, 
          unreadCount: notifications.filter((n: Notification) => !n.isRead).length 
        });
      }
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  },
  markAsRead: async (id: string) => {
    try {
      await fetch(`https://backend.youware.com/api/notifications/${id}/read`, { method: 'PATCH' });
      set(state => {
        const updated = state.notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
        return {
          notifications: updated,
          unreadCount: updated.filter(n => !n.isRead).length
        };
      });
    } catch (error) {
      console.error('Failed to mark notification as read', error);
    }
  }
}));
