import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Loader2, Calendar, User, CheckCircle2, Briefcase, MessageSquare, Star, ArrowLeft } from 'lucide-react';
import { orderApi } from '@/entities/order/api/orderApi';
import { proposalApi } from '@/entities/proposal/api/proposalApi';
import { userApi } from '@/shared/api/apiClient';
import type { OrderResponse, UserResponse } from '@/entities/order/model/types';
import Header from '@/widgets/header/Header';
import Footer from '@/widgets/footer/Footer';
import { PaymentModal } from '@/features/payment/PaymentModal';

const getCurrentUserId = () => {
  const token = localStorage.getItem('workbridge_token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Number(payload.id || payload.userId || payload.sub);
  } catch (e) { return null; }
};

const OrderDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);
  const navigate = useNavigate();
  const myUserId = getCurrentUserId();
  
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [customer, setCustomer] = useState<UserResponse | null>(null);
  const [freelancer, setFreelancer] = useState<UserResponse | null>(null);
  
  const [proposals, setProposals] = useState<any[]>([]);
  const [proposalMessage, setProposalMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proposalSent, setProposalSent] = useState(false);
  
  const [isLoading, setIsLoading] = useState(true);
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentIdToProcess, setPaymentIdToProcess] = useState<number | null>(null);
  const [selectedProposalId, setSelectedProposalId] = useState<number | null>(null);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isReviewSubmitting, setIsReviewSubmitting] = useState(false);
  const [isReviewSent, setIsReviewSent] = useState(false);

  useEffect(() => {
    const fetchOrderData = async () => {
      try {
        setIsLoading(true);
        const orderData = await orderApi.getOrderById(orderId);
        setOrder(orderData);
        
        if (orderData.customerId) {
          try {
            const customerData = await userApi.getUserById(orderData.customerId);
            setCustomer(customerData);
          } catch (e) { console.error("Не вдалося завантажити замовника"); }
        }
        
        if (orderData.freelancerId) {
          try {
            const freelancerData = await userApi.getUserById(orderData.freelancerId);
            setFreelancer(freelancerData);
          } catch (e) { console.error("Не вдалося завантажити фрілансера"); }
        }

        try {
          const props = await proposalApi.getByOrder(orderId);
          setProposals(props || []);
        } catch (e) { console.warn("Не вдалося завантажити заявки"); }

      } catch (error) {
        console.error("Помилка завантаження даних:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (orderId) fetchOrderData();
  }, [orderId]);

  const handleSubmitProposal = async () => {
    if (!proposalMessage.trim()) return;
    setIsSubmitting(true);
    try {
       await proposalApi.createProposal(orderId, proposalMessage);
       setProposalSent(true);
       setProposalMessage("");
       const updatedProps = await proposalApi.getByOrder(orderId);
       setProposals(updatedProps || []);
    } catch (e: any) {
       alert(e.response?.data?.message || "Помилка відправки заявки");
    } finally {
       setIsSubmitting(false);
    }
  };

  const handleAcceptProposal = async (proposalId: number) => {
    if (!window.confirm("Ви впевнені, що хочете обрати цього виконавця? Замовлення перейде в статус 'В процесі' і вам необхідно буде внести кошти.")) return;
    
    setSelectedProposalId(proposalId);
    try {
      const paymentId = await proposalApi.acceptProposal(proposalId);
      setPaymentIdToProcess(paymentId);
      setIsPaymentModalOpen(true);
    } catch (err: any) {
      alert(err.response?.data?.message || "Не вдалося обрати виконавця.");
    }
  };

  const onPaymentSuccess = async () => {
    alert('Кошти успішно заморожено на платформі! Виконавець може починати роботу.');
    window.location.reload();
  };
  
  const handleConfirmReady = async () => {
      try {
          await orderApi.confirmOrderReady(orderId);
          alert("Замовлення позначено як ГОТОВЕ!");
          window.location.reload();
      } catch (e) { alert("Помилка при оновленні статусу"); }
  };

  const handleCompleteAndTransfer = async () => {
      try {
          await orderApi.completeOrderAndTransfer(orderId);
          alert("Роботу прийнято! Кошти переказано фрілансеру.");
          window.location.reload();
      } catch (e) { alert("Помилка при переказі коштів."); }
  };
  
  const handleSubmitReview = async () => {
    if (!reviewComment.trim() || reviewRating < 1) return;
    setIsReviewSubmitting(true);
    try {
      await orderApi.createReview({
        orderId: order!.id,
        rating: reviewRating,
        comment: reviewComment
      });
      setIsReviewSent(true);
      alert("Відгук успішно додано!");
    } catch (e: any) {
      alert(e.response?.data?.message || "Помилка при відправці відгуку.");
    } finally {
      setIsReviewSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'CREATED':
        return <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-xl font-semibold text-[13px] border border-amber-200">Пошук виконавця</span>;
      case 'IN_PROGRESS':
        return <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-xl font-semibold text-[13px] border border-blue-200">В процесі виконання</span>;
      case 'READY':
        return <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-xl font-semibold text-[13px] border border-indigo-200">Очікує перевірки</span>;
      case 'COMPLETED':
        return <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-xl font-semibold text-[13px] border border-emerald-200">Завершено</span>;
      default:
        return <span className="px-3 py-1 bg-gray-50 text-gray-700 rounded-xl font-semibold text-[13px] border border-gray-200">{status}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F9FAFB]">
        <Loader2 className="w-10 h-10 animate-spin text-[#FF6B9E]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-[#F9FAFB] text-[#111827]">
        <h3 className="text-[20px] font-bold mb-2">Замовлення не знайдено</h3>
        <button onClick={() => navigate('/search')} className="text-[#FF6B9E] font-semibold hover:underline">Повернутися до пошуку</button>
      </div>
    );
  }

  const isCustomer = myUserId === order.customerId;
  const isFreelancer = myUserId === order.freelancerId;
  const myProposal = proposals.find(p => p.freelancer?.id === myUserId || p.freelancerId === myUserId);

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
            <Link to="/search" className="hover:text-[#111827]">Біржа послуг</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#111827] truncate">Проєкт #{order.id}</span>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            
          
            <div className="flex-1 space-y-6">
              <div className="bg-white rounded-[24px] p-6 sm:p-8 border border-[#E5E7EB] shadow-sm relative">
                
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                  <h1 className="text-[24px] sm:text-[30px] font-bold text-[#111827] leading-tight max-w-[80%]">
                    {order.title}
                  </h1>
                  <div className="text-[24px] font-extrabold text-[#10B981] whitespace-nowrap bg-[#F0FDF4] px-4 py-2 rounded-2xl border border-[#D1FAE5] self-start sm:self-auto shadow-sm">
                    ${order.price?.toLocaleString('uk-UA')}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[14px] text-[#6B7280] mb-8 border-b border-gray-100 pb-6">
                  <div className="flex items-center gap-1.5 bg-[#F9FAFB] px-3 py-1.5 rounded-xl border border-[#E5E7EB]">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="font-medium">Дедлайн: {new Date(order.deadline!).toLocaleDateString('uk-UA')}</span>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                <div className="text-[#374151] mb-8">
                  <h3 className="text-[18px] font-bold text-[#111827] mb-4">Опис завдання</h3>
                  <p className="whitespace-pre-line text-[15px] leading-relaxed bg-[#F9FAFB] p-6 rounded-2xl border border-[#E5E7EB]">
                    {order.description}
                  </p>
                </div>
                
                {order.skills && order.skills.length > 0 && (
                  <div>
                    <h3 className="text-[16px] font-bold text-[#111827] mb-3">Необхідні навички</h3>
                    <div className="flex flex-wrap gap-2">
                      {order.skills.map((s: any) => (
                        <span key={s.name} className="px-3.5 py-2 bg-[#F3F4F6] text-[#374151] rounded-xl text-[13px] font-bold border border-[#E5E7EB]">
                          {s.name} <span className="text-[#FF6B9E] ml-1 bg-white px-1.5 py-0.5 rounded-md border text-[11px]">Рівень {s.requiredLevel}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

             
              {isCustomer && order.status === 'CREATED' && (
                <div className="bg-white p-6 sm:p-8 rounded-[24px] border border-[#E5E7EB] shadow-sm">
                  <h2 className="text-[20px] font-bold text-[#111827] mb-6">Відгуки фрілансерів ({proposals.length})</h2>
                  {proposals.length === 0 ? (
                    <div className="text-[#6B7280] bg-[#F9FAFB] p-10 rounded-[20px] text-center border border-dashed border-[#E5E7EB]">
                      Наразі немає жодної заявки на цей проєкт.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {proposals.map((prop) => (
                        <div key={prop.id} className="border border-[#E5E7EB] p-5 rounded-2xl hover:border-gray-300 bg-white transition-all shadow-sm">
                          <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF1493] to-[#FF6B9E] flex items-center justify-center font-bold text-white text-[14px] shadow-sm">
                                Ф
                              </div>
                              <div>
                                <p className="font-bold text-[#111827]">Фрілансер #{prop.freelancer?.id || prop.freelancerId}</p>
                                <Link to={`/profile/${prop.freelancer?.id || prop.freelancerId}`} className="text-[12px] text-[#FF6B9E] font-medium hover:underline">Переглянути профіль</Link>
                              </div>
                            </div>
                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider border ${
                              prop.status === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                              prop.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border-rose-200' : 
                              'bg-gray-50 text-gray-600 border-gray-200'
                            }`}>
                              {prop.status === 'PENDING' ? 'Очікує' : prop.status === 'ACCEPTED' ? 'Прийнято' : 'Відхилено'}
                            </span>
                          </div>
                          <p className="text-[#4B5563] text-[14px] mb-4 leading-relaxed bg-[#F9FAFB] p-4 rounded-xl border border-gray-50">{prop.message}</p>
                          
                          {prop.status === 'PENDING' && (
                            <button 
                              onClick={() => handleAcceptProposal(prop.id)}
                              disabled={selectedProposalId === prop.id}
                              className="px-6 h-[44px] bg-[#111827] text-white text-[14px] font-bold rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
                            >
                              {selectedProposalId === prop.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Обрати виконавця та внести кошти"}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

           
            <div className="w-full lg:w-[360px] shrink-0 space-y-6">
              
            
              <div className="bg-white rounded-[24px] p-6 shadow-sm border border-[#E5E7EB]">
                <h3 className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider mb-4">Замовник проєкту</h3>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gray-100 overflow-hidden shrink-0 border border-gray-200 shadow-inner">
                    {customer?.avatarUrl ? (
                       <img src={customer.avatarUrl} alt="Замовник" className="w-full h-full object-cover" />
                    ) : (
                       <div className="w-full h-full flex items-center justify-center bg-gray-50"><User className="w-7 h-7 text-gray-400" /></div>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-[#111827] text-[16px]">{customer?.fullName || `Клієнт #${order.customerId}`}</p>
                    <Link to={`/profile/${order.customerId}`} className="text-[13px] font-semibold text-[#FF6B9E] hover:underline">Дивитись профіль</Link>
                  </div>
                </div>
              </div>

           
              {order.freelancerId && (
                <div className="bg-white rounded-[24px] p-6 shadow-sm border border-[#E5E7EB]">
                  <h3 className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider mb-4">Обраний виконавець</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gray-100 overflow-hidden shrink-0 border border-gray-200 shadow-inner">
                      {freelancer?.avatarUrl ? (
                         <img src={freelancer.avatarUrl} alt="Фрілансер" className="w-full h-full object-cover" />
                      ) : (
                         <div className="w-full h-full flex items-center justify-center bg-gray-50"><Briefcase className="w-7 h-7 text-gray-400" /></div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-[#111827] text-[16px]">{freelancer?.fullName || `Виконавець #${order.freelancerId}`}</p>
                      <Link to={`/profile/${order.freelancerId}`} className="text-[13px] font-semibold text-[#FF6B9E] hover:underline">Дивитись профіль</Link>
                    </div>
                  </div>
                </div>
              )}

             
              <div className="bg-white rounded-[24px] p-6 shadow-sm border border-[#E5E7EB]">
                
             
                {order.status === 'COMPLETED' && (isCustomer || isFreelancer) ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-start gap-3 mb-2">
                       <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                       <div>
                         <p className="font-bold text-emerald-800 text-[14px]">Проєкт успішно завершено</p>
                         <p className="text-[12px] text-emerald-700 mt-0.5">Роботу прийнято замовником, а кошти було перераховано виконавцю.</p>
                       </div>
                    </div>

                    {!isReviewSent ? (
                      <div className="bg-[#F9FAFB] p-4 rounded-2xl border border-[#E5E7EB]">
                        <h3 className="text-[13px] font-bold text-[#111827] mb-3 uppercase tracking-wider">Залишити відгук</h3>
                        
                        <div className="flex items-center gap-1 mb-4 bg-white p-2 rounded-xl border justify-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => setReviewRating(star)}
                              className="focus:outline-none transition-transform hover:scale-110 px-1"
                            >
                              <Star className={`w-6 h-6 ${reviewRating >= star ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                            </button>
                          ))}
                        </div>
                        
                        <textarea
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder={isCustomer ? "Напишіть, як вам робота фрілансера..." : "Напишіть, як вам співпраця із замовником..."}
                          className="w-full p-3 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] focus:outline-none resize-none mb-3 text-[14px] bg-white text-[#111827]"
                          rows={4}
                        />
                        
                        <button
                          onClick={handleSubmitReview}
                          disabled={isReviewSubmitting || !reviewComment.trim()}
                          className="w-full h-[44px] rounded-xl text-white text-[14px] font-bold bg-[#111827] hover:bg-gray-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                        >
                          {isReviewSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Надіслати відгук"}
                        </button>
                      </div>
                    ) : (
                      <div className="bg-[#F0FDF4] p-5 rounded-2xl text-center border border-[#D1FAE5]">
                        <p className="font-bold text-[#10B981] text-[14px] mb-1">Відгук успішно надіслано!</p>
                        <p className="text-[#6B7280] text-[12px]">Дякуємо за вашу оцінку. Вона з'явиться в профілі користувача.</p>
                      </div>
                    )}
                  </div>
                ) : 
                
              
                isCustomer ? (
                  <div className="space-y-3">
                     <div className="p-3 bg-gray-50 border rounded-xl text-center text-[13px] font-medium text-gray-500 mb-2">
                       Ви є власником (замовником) цього проєкту.
                     </div>
                     
                     {(order.status === 'IN_PROGRESS' || order.status === 'READY') && (
                       <button 
                         onClick={() => navigate(`/workspace/${order.id}`)}
                         className="w-full h-[48px] rounded-xl text-[#111827] font-bold bg-[#F3F4F6] border border-[#E5E7EB] hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 shadow-sm"
                       >
                         <MessageSquare className="w-5 h-5 text-gray-500" /> Робочий простір (Workspace)
                       </button>
                     )}

                     {order.status === 'READY' && (
                       <button 
                         onClick={handleCompleteAndTransfer}
                         className="w-full h-[48px] rounded-xl text-white font-bold bg-[#10B981] hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2 shadow-md"
                       >
                         <CheckCircle2 className="w-5 h-5" /> Прийняти роботу та сплатити
                       </button>
                     )}
                  </div>

              
                ) : isFreelancer ? (
                  <div className="space-y-3">
                     <div className="p-3 bg-gray-50 border rounded-xl text-center text-[13px] font-medium text-gray-500 mb-2">
                       Вас затверджено виконавцем цього проєкту.
                     </div>
                     
                      {(order.status === 'IN_PROGRESS' || order.status === 'READY') && (
                        <button 
                          onClick={() => navigate(`/workspace/${order.id}`)}
                          className="w-full h-[48px] rounded-xl text-[#111827] font-bold bg-[#F3F4F6] border border-[#E5E7EB] hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 shadow-sm"
                        >
                          <MessageSquare className="w-5 h-5 text-gray-500" /> Робочий простір (Workspace)
                        </button>
                      )}

                     {order.status === 'IN_PROGRESS' && (
                       <button 
                         onClick={handleConfirmReady}
                         className="w-full h-[48px] rounded-xl text-white font-bold bg-[#2563EB] hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-md"
                       >
                         <CheckCircle2 className="w-5 h-5" /> Подати роботу на перевірку
                       </button>
                     )}
                  </div>
               
              
                ) : order.status === 'CREATED' && (
                  <div>
                    {myProposal ? (
                      <div className="bg-[#F9FAFB] p-5 rounded-2xl text-center border border-[#E5E7EB]">
                        <p className="font-bold text-[#111827] mb-1 text-[15px]">Ви вже подали заявку</p>
                        <p className="text-[#6B7280] text-[13px] mt-2">Статус розгляду: <strong className="text-[#FF6B9E] uppercase text-[12px] bg-white px-2 py-0.5 border rounded-md">
                          {myProposal.status === 'PENDING' ? 'Очікує' : myProposal.status === 'ACCEPTED' ? 'Прийнято' : 'Відхилено'}
                        </strong></p>
                      </div>
                    ) : proposalSent ? (
                      <div className="flex flex-col items-center justify-center gap-1.5 text-[#10B981] font-bold p-5 bg-[#F0FDF4] rounded-2xl border border-[#D1FAE5] text-center">
                        <CheckCircle2 className="w-6 h-6" />
                        <span className="text-[15px]">Заявку успішно надіслано!</span>
                      </div>
                    ) : (
                      <>
                        <h3 className="text-[14px] font-bold text-[#111827] mb-3 uppercase tracking-wider">Подати заявку на проєкт</h3>
                        <textarea 
                          value={proposalMessage}
                          onChange={(e) => setProposalMessage(e.target.value)}
                          placeholder="Зацікавив проєкт? Напишіть замовнику супровідний лист: вкажіть ваш досвід та чому саме ви ідеально підходите..."
                          className="w-full p-3 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] focus:outline-none resize-none mb-4 text-[14px] bg-[#F9FAFB] text-[#111827]"
                          rows={5}
                        />
                        <button 
                          onClick={handleSubmitProposal}
                          disabled={isSubmitting || !proposalMessage.trim()}
                          className="w-full h-[46px] rounded-xl text-white text-[14px] font-bold bg-[#111827] hover:bg-gray-800 disabled:opacity-50 transition-all shadow-md flex items-center justify-center"
                        >
                          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Відгукнутися на проєкт"}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />

     
      {paymentIdToProcess && (
        <PaymentModal 
          paymentId={paymentIdToProcess} 
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          onPaymentSuccess={onPaymentSuccess} 
        />
      )}
    </div>
  );
};

export default OrderDetailsPage;