
export interface LocalNotification {
  id: string;
  title: string;
  message: string;
  relatedId?: number;
  isRead: boolean;
  createdAt: string;
}

const STORAGE_KEY = 'workbridge_local_notifications';

export const notificationService = {
  getNotifications: (): LocalNotification[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getUnreadCount: (): number => {
    return notificationService.getNotifications().filter(n => !n.isRead).length;
  },

  addNotification: (title: string, message: string, relatedId?: number) => {
    const notifications = notificationService.getNotifications();
    
    const isDuplicate = notifications.some(n => n.title === title && n.relatedId === relatedId && !n.isRead);
    if (isDuplicate) return;

    const newNotif: LocalNotification = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      message,
      relatedId,
      isRead: false,
      createdAt: new Date().toISOString()
    };

    notifications.unshift(newNotif);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    
    // Сповіщаємо Header про зміни
    window.dispatchEvent(new Event('workbridge_notifications_changed'));
  },


  markAsRead: (id: string) => {
    const notifications = notificationService.getNotifications().map(n => 
      n.id === id ? { ...n, isRead: true } : n
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    window.dispatchEvent(new Event('workbridge_notifications_changed'));
  }
};