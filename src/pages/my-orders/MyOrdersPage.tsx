
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, ArrowLeft, ChevronRight, ChevronLeft, Briefcase } from 'lucide-react';
import { orderApi } from '@/entities/order/api/orderApi';
import type { OrderResponse } from '@/entities/order/model/types';
import GigCard from '@/entities/order/ui/GigCard';
import Header from '@/widgets/header/Header'; 
import Footer from '@/widgets/footer/Footer'; 

const ITEMS_PER_PAGE = 12;

const getCurrentUserId = () => {
  const token = localStorage.getItem('workbridge_token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Number(payload.id || payload.userId || payload.sub) || null;
  } catch (e) { 
    return null; 
  }
};

const MyOrdersPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const myUserId = getCurrentUserId();

  const urlPage = Number(searchParams.get('page')) || 1;


  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMyOrders = async () => {
      if (!myUserId) {
        setError('Користувач не авторизований.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        
        const data = await orderApi.searchOrders(
          '', 
          urlPage - 1, 
          ITEMS_PER_PAGE, 
          { customerId: myUserId } 
        );
        
        setOrders(data.content || []);
        setTotalPages(data.totalPages || 1);
        setTotalElements(data.totalElements || 0);
      } catch (err) {
        setError('Не вдалося завантажити ваші замовлення. Сервер недоступний.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyOrders();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [myUserId, urlPage]);

  const handlePageChange = (pageNumber: number) => {
    const params = new URLSearchParams(searchParams);
    if (pageNumber > 1) {
      params.set('page', String(pageNumber));
    } else {
      params.delete('page');
    }
    setSearchParams(params);
  };

  return (
    <div className="w-full bg-[#F9FAFB] min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 w-full bg-white relative z-10 pt-10 pb-20">
       
        <div 
          className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,155,106,0.25)_1.5px,rgba(255,107,158,0.12)_1.5px,transparent_2px)] [background-size:26px_26px] pointer-events-none z-0"
        />
        
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 w-full relative z-10">
          
         
          <div className="flex items-center gap-2 text-[13px] text-[#6B7280] mb-8 font-medium">
            <button 
              onClick={() => navigate(-1)} 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#111827] transition-colors mr-2 shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Назад
            </button>
            <Link to="/" className="hover:text-[#111827]">WorkBridge</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#111827]">Мої замовлення</span>
          </div>

       
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-[32px] sm:text-[40px] font-bold text-[#111827] leading-tight">
                Мої створені замовлення
              </h1>
              <p className="text-[#6B7280] text-[16px] mt-2">Знайдено замовлень: {totalElements}</p>
            </div>
          </div>

          <main className="w-full">
            {isLoading ? (
              <div className="flex justify-center h-[400px] items-center bg-white rounded-[24px] border border-[#E5E7EB]">
                <Loader2 className="w-10 h-10 animate-spin text-[#FF6B9E]" />
              </div>
            ) : error ? (
              <div className="text-center py-20 bg-white rounded-[24px] border border-red-100 text-red-500 font-medium">
                {error}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-32 bg-white rounded-[24px] border border-[#E5E7EB]">
                <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-[20px] font-bold text-[#111827] mb-2">Ви ще не створювали замовлень</h3>
                <p className="text-[#6B7280]">Тут з'являться проєкти, які ви опублікуєте на платформі.</p>
              </div>
            ) : (
             
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {orders.map((order) => (
                  <div key={order.id} className="w-full flex justify-center">
                 
                    <GigCard order={order} />
                  </div>
                ))}
              </div>
            )}

          
            {!isLoading && totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12 pt-6 border-t border-gray-100">
                <button
                  onClick={() => handlePageChange(urlPage - 1)}
                  disabled={urlPage === 1}
                  className="w-10 h-10 flex items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#111827] hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white transition-colors shadow-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNumber = index + 1;
                  const isActive = pageNumber === urlPage;

                  return (
                    <button
                      key={pageNumber}
                      onClick={() => handlePageChange(pageNumber)}
                      className={`w-10 h-10 text-[14px] font-bold rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-[#111827] text-white shadow-md'
                          : 'bg-white border border-[#E5E7EB] text-[#4B5563] hover:border-[#FF6B9E] hover:text-[#FF6B9E] shadow-sm'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(urlPage + 1)}
                  disabled={urlPage === totalPages}
                  className="w-10 h-10 flex items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#111827] hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white transition-colors shadow-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default MyOrdersPage;