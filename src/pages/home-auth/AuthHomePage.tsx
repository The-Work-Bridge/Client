import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, FileText, PlusCircle, Loader2, AlertCircle } from 'lucide-react';
import { orderApi } from '@/entities/order/api/orderApi';
import type { OrderResponse } from '@/entities/order/model/types';

import GigCard from '@/entities/order/ui/GigCard';

const AuthHomePage = () => {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const scrollRef1 = useRef<HTMLDivElement>(null);
  const navigate = useNavigate(); 

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await orderApi.searchOrders('', 0, 10, { status: 'CREATED' });
        setOrders(data.content || []);
      } catch (err) {
        setError('Не вдалося завантажити пропозиції. Перевірте з\'єднання з сервером.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

 const scroll = (
  ref: React.RefObject<HTMLElement | null>,
  direction: 'left' | 'right'
) => {
  ref.current?.scrollBy({
    left: direction === 'left' ? -320 : 320,
    behavior: 'smooth',
  });
};

  return (
    <div className="w-full bg-white relative z-10 pt-10 pb-20 bg-[radial-gradient(#E5E7EB_1.5px,transparent_1.5px)] [background-size:24px_24px]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 relative z-10">
 
        
      
        <div className="flex flex-col md:flex-row gap-6 mb-16">
          
         

          <div 
            onClick={() => navigate('/create-order')} 
            className="bg-white border border-[#E5E7EB] rounded-[20px] p-5 flex items-center gap-5 w-full md:w-[400px] cursor-pointer hover:border-[#FF6B9E] transition-colors shadow-sm relative group overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-pink-50 transition-colors">
              <PlusCircle className="w-6 h-6 text-[#4B5563] group-hover:text-[#FF6B9E]" />
            </div>
            <div>
               <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Рекомендовано</p>
               <h3 className="text-[16px] font-bold text-[#111827]">Розпочати новий проект</h3>
            </div>
          </div>

        </div>

     
        <div className="mb-12 relative">
          <h2 className="text-[24px] font-bold text-[#111827] mb-6">На основі того, що ви шукаєте</h2>
          
          {isLoading ? (
            <div className="flex items-center justify-center h-[200px]"><Loader2 className="w-8 h-8 animate-spin text-[#FF6B9E]" /></div>
          ) : error ? (
            <div className="flex items-center gap-2 text-red-500 bg-red-50 p-4 rounded-xl border border-red-100"><AlertCircle className="w-5 h-5"/> {error}</div>
          ) : orders.length === 0 ? (
             <div className="text-gray-500 py-10">Немає доступних пропозицій. Створіть першу!</div>
          ) : (
            <div className="relative flex items-center group">
              <div ref={scrollRef1} className="flex gap-6 overflow-x-auto pb-4 scroll-smooth" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {orders.map((order) => <GigCard key={order.id} order={order} />)}
              </div>
              <button onClick={() => scroll(scrollRef1, 'right')} className="absolute right-0 w-12 h-12 bg-white rounded-full shadow-lg border border-[#E5E7EB] flex items-center justify-center hover:scale-105 transition-transform z-10 translate-x-4 opacity-0 group-hover:opacity-100">
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthHomePage;
