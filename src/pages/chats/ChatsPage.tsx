
import React, { useState, useEffect } from 'react';
import { Loader2, Briefcase, UserCircle, MessageSquareOff } from 'lucide-react';
import { orderApi } from '@/entities/order/api/orderApi';
import type { OrderResponse } from '@/entities/order/model/types';
import GigCard from '@/entities/order/ui/GigCard';
import Header from '@/widgets/header/Header';
import Footer from '@/widgets/footer/Footer';

const getCurrentUserId = () => {
  const token = localStorage.getItem('workbridge_token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const extractedId = payload.id || payload.userId;
    if (extractedId) return extractedId;
    
    if (payload.sub && !isNaN(Number(payload.sub))) {
      return Number(payload.sub);
    }
    return payload.sub || null;
  } catch (e) { 
    return null; 
  }
};

const ChatsPage = () => {
  const myUserId = getCurrentUserId();
  
  const [activeRoleTab, setActiveRoleTab] = useState<'freelancer' | 'customer'>('freelancer');
  
  const [activeStatusTab, setActiveStatusTab] = useState<string>('IN_PROGRESS');

  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const statuses = [
    { value: 'ALL', label: 'Всі чати' },
    { value: 'IN_PROGRESS', label: 'В процесі (Активні)' },
    { value: 'READY', label: 'Очікують перевірки' },
    { value: 'COMPLETED', label: 'Завершені' }
  ];

  useEffect(() => {
    const fetchMyChats = async () => {
      if (!myUserId) return;
      setIsLoading(true);
      setError(null);
      
      try {
        const filters: any = {};
        
        if (activeRoleTab === 'customer') {
          filters.customerId = myUserId; 
        } else {
          filters.freelancerId = myUserId; 
        }

        if (activeStatusTab !== 'ALL') {
          filters.status = activeStatusTab;
        }

        const data = await orderApi.searchOrders('', 0, 50, filters);
        const activeChats = (data.content || []).filter(order => order.status !== 'CREATED');

        setOrders(activeChats);
        
      } catch (err) {
        setError("Не вдалося завантажити чати. Перевірте з'єднання з мережею.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyChats();
  }, [activeRoleTab, activeStatusTab, myUserId]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F9FAFB]">
      
 
      <Header />

      <main className="flex-1 pb-20 relative">
        
      
        <div 
          className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,155,106,0.15)_1.5px,rgba(255,107,158,0.08)_1.5px,transparent_2px)] [background-size:24px_24px] pointer-events-none z-0"
        />

        <div className="relative z-10">
      
          <div className="bg-white/80 backdrop-blur-md border-b border-[#E5E7EB] pt-12 pb-6 px-4 sm:px-8">
            <div className="max-w-[1400px] mx-auto">
              <h1 className="text-[32px] sm:text-[40px] font-bold text-[#111827] mb-2 leading-tight">
                Мої чати
              </h1>
              <p className="text-[#6B7280] mb-8 text-[15px]">
                Робочі простори для проєктів, які зараз розробляються або знаходяться на перевірці.
              </p>

              {/* Головні Вкладки (Роль) */}
              <div className="flex gap-4 border-b border-gray-200">
                <button 
                  onClick={() => { setActiveRoleTab('freelancer'); setActiveStatusTab('IN_PROGRESS'); }}
                  className={`pb-4 flex items-center gap-2 px-2 text-[16px] font-bold transition-colors relative ${
                    activeRoleTab === 'freelancer' ? 'text-[#FF6B9E]' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <Briefcase className="w-5 h-5" />
                  Я виконую (Фрілансер)
                  {activeRoleTab === 'freelancer' && (
                    <span className="absolute bottom-[-1px] left-0 w-full h-[3px] bg-[#FF6B9E] rounded-t-full"></span>
                  )}
                </button>
                <button 
                  onClick={() => { setActiveRoleTab('customer'); setActiveStatusTab('IN_PROGRESS'); }}
                  className={`pb-4 flex items-center gap-2 px-2 text-[16px] font-bold transition-colors relative ${
                    activeRoleTab === 'customer' ? 'text-[#FF6B9E]' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <UserCircle className="w-5 h-5" />
                  Замовлено мною (Клієнт)
                  {activeRoleTab === 'customer' && (
                    <span className="absolute bottom-[-1px] left-0 w-full h-[3px] bg-[#FF6B9E] rounded-t-full"></span>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-8">
            
         
            <div className="flex flex-wrap gap-2 mb-8">
              {statuses.map(status => (
                <button
                  key={status.value}
                  onClick={() => setActiveStatusTab(status.value)}
                  className={`px-4 py-2 rounded-full text-[13px] font-bold transition-all shadow-sm ${
                    activeStatusTab === status.value 
                      ? 'bg-[#111827] text-white shadow-md' 
                      : 'bg-white border border-[#E5E7EB] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]'
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </div>

        
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px]">
                <Loader2 className="w-10 h-10 animate-spin text-[#FF6B9E]" />
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-500 p-6 rounded-2xl text-center border border-red-100 font-medium max-w-2xl mx-auto shadow-sm">
                {error}
              </div>
            ) : orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border border-[#E5E7EB] rounded-[24px] shadow-sm max-w-3xl mx-auto">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                  <MessageSquareOff className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-[20px] font-bold text-[#111827] mb-2">Немає активних чатів</h3>
                <p className="text-[#6B7280] text-center px-6">
                  У цій категорії поки що немає створених робочих просторів або замовлень.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {orders.map((order) => (
                  <div key={order.id} className="w-full flex justify-center backdrop-blur-[1px]">
                     <GigCard order={order} />
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ChatsPage;