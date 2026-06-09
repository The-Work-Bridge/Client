import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Logo from '@/shared/ui/Logo';
import { useAuthStore } from '@/entities/user/model/authStore';

import { Bell, User, PlusCircle, Search, MessageSquare, LogIn, UserPlus, Clock, ListOrdered } from 'lucide-react';
import { apiClient } from '@/shared/api/apiClient';

import { notificationService } from '@/shared/services/notificationService';
import { orderApi } from '@/entities/order/api/orderApi'; 
import type { LocalNotification } from '@/shared/services/notificationService';

const getCurrentUserFromToken = () => {
  const token = localStorage.getItem('workbridge_token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      id: Number(payload.id || payload.userId || payload.sub),
      fullName: payload.fullName || payload.name || 'Користувач',
      email: payload.email || ''
    };
  } catch (e) { 
    return null; 
  }
};

const Header = () => {
  const { isAuthenticated, logout, avatarUrl, setAvatarUrl } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const currentUserInfo = getCurrentUserFromToken();
  const myUserId = currentUserInfo?.id;
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  const [notifications, setNotifications] = useState<LocalNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAuthenticated && myUserId && !avatarUrl) {
      apiClient.get(`/user/${myUserId}`)
        .then(res => {
          if (res.data.avatarUrl) {
            setAvatarUrl(res.data.avatarUrl);
          }
        })
        .catch(err => console.error("Помилка завантаження аватара в хедері", err));
    }
  }, [isAuthenticated, myUserId, avatarUrl, setAvatarUrl]);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const syncLocalNotifications = () => {
    setNotifications(notificationService.getNotifications());
    setUnreadCount(notificationService.getUnreadCount());
  };

  const checkStatusChangesInBackground = async () => {
    try {
      if (!isAuthenticated) return;
      
      let response;
      if (typeof (orderApi as any).getOrders === 'function') {
        response = await (orderApi as any).getOrders();
      } else if (typeof (orderApi as any).search === 'function') {
        response = await (orderApi as any).search({ page: 0, size: 50 });
      } else {
        return;
      }
      
      const currentOrders = Array.isArray(response) ? response : response?.content || [];
      if (!currentOrders.length) return;

      const seenStatusesStr = localStorage.getItem('workbridge_seen_statuses');
      const seenStatuses = seenStatusesStr ? JSON.parse(seenStatusesStr) : {};

      currentOrders.forEach((order: any) => {
        const previousStatus = seenStatuses[order.id];

        if (previousStatus && previousStatus !== order.status) {
          let title = "Оновлення проєкту";
          let message = `Статус замовлення #${order.id} змінено на "${order.status}"`;

          if (order.status === 'IN_PROGRESS') {
            title = "Заявку прийнято! 🎉";
            message = `Вас обрано виконавцем для проєкту "${order.title}". Можна починати роботу!`;
          } else if (order.status === 'READY') {
            title = "Роботу виконано! 👀";
            message = `Виконавець позначив проєкт "${order.title}" як виконаний. Перевірте результат.`;
          } else if (order.status === 'COMPLETED') {
            title = "Проєкт завершено! 💰";
            message = `Роботу по проєкту "${order.title}" успішно прийнято, кошти надіслано.`;
          }

          notificationService.addNotification(title, message, order.id);
        }
        seenStatuses[order.id] = order.status;
      });

      localStorage.setItem('workbridge_seen_statuses', JSON.stringify(seenStatuses));
    } catch (error) {
      console.warn("Фонова перевірка сповіщень не вдалася");
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    
    syncLocalNotifications();
    window.addEventListener('workbridge_notifications_changed', syncLocalNotifications);
    
    checkStatusChangesInBackground();
    const interval = setInterval(checkStatusChangesInBackground, 15000);

    return () => {
      window.removeEventListener('workbridge_notifications_changed', syncLocalNotifications);
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notif: LocalNotification) => {
    notificationService.markAsRead(notif.id);
    setIsNotificationOpen(false);
    if (notif.relatedId) {
      navigate(`/orders/${notif.relatedId}`);
      if (window.location.pathname.includes(`/orders/${notif.relatedId}`)) {
        window.location.reload();
      }
    }
  };
  // --------------------------------

  return (
    <header className="flex items-center justify-between px-4 sm:px-8 py-4 bg-white border-b border-[#E5E7EB] sticky top-0 z-50 shadow-sm">
      <div className="flex items-center gap-8 w-full">
        
        <Link to="/" className="shrink-0 flex items-center hover:opacity-80 transition-opacity">
          <Logo />
        </Link>
        
        {isAuthenticated && (
          <form 
            onSubmit={handleSearch} 
            className="hidden md:flex items-center bg-[#F9FAFB] border border-[#E5E7EB] rounded-full px-4 py-2 w-full max-w-md transition-all focus-within:border-[#FF6B9E] focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(255,107,158,0.1)]"
          >
            <Search className="w-5 h-5 text-gray-400 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Пошук проєктів або фрілансерів..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-sm text-gray-700 placeholder-gray-400"
            />
          </form>
        )}
        
        <div className="flex items-center gap-4 ml-auto">
          {isAuthenticated ? (
            <>
              <button onClick={() => navigate('/create-order')} className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#FF9B62] to-[#FF6B9E] text-white text-sm font-semibold rounded-full hover:opacity-90 transition-opacity">
                <PlusCircle className="w-4 h-4" /> Створити
              </button>

              <Link to="/chats" className="text-[#4B5563] hover:text-[#111827] transition-colors relative ml-2">
                <MessageSquare className="w-6 h-6" />
                <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              </Link>

              <div className="relative ml-2 flex items-center" ref={notificationRef}>
                <button 
                  onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                  className="text-[#4B5563] hover:text-[#111827] transition-colors relative"
                >
                  <Bell className="w-6 h-6" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#FF6B9E] border-2 border-white rounded-full animate-pulse"></span>
                  )}
                </button>

                {isNotificationOpen && (
                  <div className="absolute right-0 top-full mt-4 w-80 bg-white rounded-2xl shadow-xl border border-[#E5E7EB] py-2 z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                      <span className="font-bold text-xs uppercase tracking-wider text-gray-500">Сповіщення</span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] bg-pink-100 text-[#FF6B9E] font-bold px-2 py-0.5 rounded-full">
                          +{unreadCount} нових
                        </span>
                      )}
                    </div>

                    <div className="max-h-[300px] overflow-y-auto divide-y divide-gray-50">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-400">
                          У вас немає нових сповіщень
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id}
                            onClick={() => handleNotificationClick(notif)}
                            className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer text-left relative ${!notif.isRead ? 'bg-pink-50/40' : ''}`}
                          >
                            {!notif.isRead && (
                              <span className="absolute top-5 right-4 w-2 h-2 bg-[#FF6B9E] rounded-full" />
                            )}
                            <h4 className="text-sm font-bold text-gray-900 pr-4">{notif.title}</h4>
                            <p className="text-xs text-gray-600 mt-1 leading-normal pr-2">{notif.message}</p>
                            <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-2">
                              <Clock className="w-3 h-3" />
                              <span>{new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="relative group cursor-pointer ml-2">
                <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden hover:border-[#FF6B9E] transition-colors">
                  {avatarUrl ? (
                    <img 
                      src={avatarUrl} 
                      alt={currentUserInfo?.fullName} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <User className="w-5 h-5 text-gray-500 group-hover:text-[#FF6B9E]" />
                  )}
                </div>
                
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 z-50">
                  <div className="p-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {currentUserInfo?.fullName}
                    </p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {currentUserInfo?.email}
                    </p>
                  </div>
                  
                  <div className="p-2 flex flex-col gap-1">
                    <button onClick={() => navigate(`/profile/${myUserId}`)} className="text-left w-full px-3 py-2 text-sm font-medium text-gray-700 hover:bg-pink-50 hover:text-[#FF6B9E] rounded-lg transition-colors flex items-center gap-2">
                      <User className="w-4 h-4" /> Мій профіль
                    </button>
                    
                  
                    <button onClick={() => navigate('/my-orders')} className="text-left w-full px-3 py-2 text-sm font-medium text-gray-700 hover:bg-pink-50 hover:text-[#FF6B9E] rounded-lg transition-colors flex items-center gap-2">
                      <ListOrdered className="w-4 h-4" /> Мої замовлення
                    </button>
                    
                    <div className="h-px bg-gray-100 my-1 w-full"></div>
                    <button onClick={() => { logout(); navigate('/'); }} className="text-left w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      Вийти
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-semibold text-gray-700 hover:text-[#FF6B9E] transition-colors flex items-center gap-2">
                <LogIn className="w-4 h-4 hidden sm:block" /> Увійти
              </Link>
              <Link to="/register" className="px-4 py-2 bg-[#111827] hover:bg-gray-800 text-white text-sm font-semibold rounded-full transition-colors flex items-center gap-2">
                <UserPlus className="w-4 h-4 hidden sm:block" /> Реєстрація
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;