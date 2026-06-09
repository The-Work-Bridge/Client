
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Camera, Edit2, Mail, Phone, Star, Briefcase, Loader2, Save, X, Clock, CreditCard, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiClient } from '@/shared/api/apiClient'; 
import axios from 'axios';
import { stripeApi } from '@/shared/api/stripeApi'; 
import Header from '@/widgets/header/Header'; 
import Footer from '@/widgets/footer/Footer'; 

const getCurrentUserId = () => {
  const token = localStorage.getItem('workbridge_token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Number(payload.id || payload.userId || payload.sub);
  } catch (e) { return null; }
};

interface SkillResponse {
  skillId: number;
  name: string;
  averageProficiency: number;
  reviewCount: number;
}

interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  avatarUrl: string;
  timeZone: string;
  skills: SkillResponse[];
}

interface ReviewAuthor {
  id: number;
  avatarUrl: string | null;
}

interface Review {
  id: number;
  comment: string;
  rating: number;
  author?: ReviewAuthor; 
}

const UserProfilePage = () => {
  const { id } = useParams<{ id: string }>();
  const profileId = Number(id);
  const myUserId = getCurrentUserId();
  const isMyProfile = myUserId === profileId;

  const [user, setUser] = useState<UserProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', timeZone: '' });
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);

  // Стейты Stripe
  const [stripeStatus, setStripeStatus] = useState<any>(null);
  const [isStripeLoading, setIsStripeLoading] = useState(false);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setIsLoading(true);
        const [userRes, reviewsRes] = await Promise.all([
          apiClient.get<UserProfile>(`/user/${profileId}`),
          apiClient.get<Review[]>(`/user/reviews/${profileId}`)
        ]);
        
        setUser(userRes.data);
        setFormData({
          name: userRes.data.fullName || '',
          email: userRes.data.email || '',
          phone: userRes.data.phoneNumber || '',
          timeZone: userRes.data.timeZone || ''
        });
        setReviews(reviewsRes.data);

        if (isMyProfile) {
           try {
              const status = await stripeApi.getStatus();
              setStripeStatus(status);
           } catch (e) {
              console.log("Stripe акаунт ще не створено");
           }
        }
      } catch (error) {
        console.error("Помилка завантаження профілю:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (profileId) {
      fetchProfileData();
    }
  }, [profileId, isMyProfile]);


  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    if (isMyProfile && stripeStatus !== null && !stripeStatus.isReady) {
      intervalId = setInterval(async () => {
        try {
          const status = await stripeApi.getStatus();
          setStripeStatus(status);
          if (status.isReady) {
            clearInterval(intervalId); 
          }
        } catch (e) {
         
        }
      }, 4000); 
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isMyProfile, stripeStatus]);

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      const res = await apiClient.post<UserProfile>('/user/update', formData);
      setUser(res.data);
      setIsEditing(false);
    } catch (error) {
      console.error("Помилка оновлення профілю:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsAvatarUploading(true);
      const urlResponse = await apiClient.post('/user/avatar/upload-url', { fileName: file.name, contentType: file.type });
      const uploadUrl = urlResponse.data.uploadUrl || urlResponse.data.url;
      const key = urlResponse.data.key || urlResponse.data.storageKey;

      if (!uploadUrl || !key) return;

      await axios.put(uploadUrl, file, { headers: { 'Content-Type': file.type } });

      const confirmResponse = await apiClient.post(`/user/avatar/confirm-upload?key=${encodeURIComponent(key)}`);
      setUser(prev => prev ? { ...prev, avatarUrl: confirmResponse.data.downloadUrl } : null);
      
    } catch (error) {
      console.error("Помилка завантаження аватара:", error);
    } finally {
      setIsAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = ''; 
    }
  };

  const handleStripeConnect = async () => {
    try {
      setIsStripeLoading(true);
      const res = await stripeApi.createOnboardingLink();
      window.location.href = res.onboardingUrl;
    } catch (e) {
      alert("Не вдалося згенерувати посилання на Stripe. Спробуйте пізніше.");
    } finally {
      setIsStripeLoading(false);
    }
  };


  const handleStripeSync = async () => {
    try {
      setIsStripeLoading(true);
      const status = await stripeApi.syncStatus();
      setStripeStatus(status);
    } catch (e) {
      console.error(e);
    } finally {
      setIsStripeLoading(false);
    }
  };

  if (isLoading) return <div className="flex h-screen items-center justify-center bg-gray-50"><Loader2 className="w-10 h-10 animate-spin text-[#FF6B9E]" /></div>;
  if (!user) return <div className="p-8 text-center text-gray-500">Користувача не знайдено.</div>;

  return (
    <div className="w-full min-h-screen flex flex-col bg-[#F9FAFB]">
      
     
      <Header />

   
      <div className="flex-1 w-full relative z-10 pb-12">
        
        
        <div 
          className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,155,106,0.25)_1.5px,rgba(255,107,158,0.12)_1.5px,transparent_2px)] [background-size:26px_26px] pointer-events-none z-0"
        />

       
        <div className="relative z-10 bg-white border-b border-gray-200">
          <div className="h-32 bg-gradient-to-r from-[#FF9B62] to-[#FF6B9E] w-full"></div>
          <div className="max-w-5xl mx-auto px-6 sm:px-8">
            <div className="relative flex justify-between items-end -mt-12 pb-6">
              <div className="flex items-end gap-6">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-200 overflow-hidden shrink-0 shadow-sm relative">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-pink-50 text-[#FF6B9E] text-4xl font-bold">
                        {user.fullName?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    )}
                    {isAvatarUploading && (
                      <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-[#FF6B9E]" />
                      </div>
                    )}
                  </div>
                  
                  {isMyProfile && (
                    <>
                      <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isAvatarUploading}
                        className="absolute bottom-1 right-1 p-2.5 bg-white border border-gray-200 rounded-full text-gray-600 hover:text-[#FF6B9E] hover:border-[#FF6B9E] shadow-sm transition-colors disabled:bg-gray-100"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                <div className="mb-2">
                  <h1 className="text-2xl font-bold text-gray-900">{user.fullName || 'Без імені'}</h1>
                  <p className="text-gray-500 font-medium flex items-center gap-1.5 mt-1">
                    <Briefcase className="w-4 h-4" /> Користувач WorkBridge
                  </p>
                </div>
              </div>

              {isMyProfile && !isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="mb-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" /> Редагувати профіль
                </button>
              )}
            </div>
          </div>
        </div>

       
        <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-8 mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          
        
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Контактна інформація</h2>
              
              {isEditing ? (
                <div className="space-y-4">
                  <div><label className="text-[12px] font-semibold text-gray-500 mb-1 block">ПІБ</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg text-sm focus:border-[#FF6B9E] focus:outline-none" /></div>
                  <div><label className="text-[12px] font-semibold text-gray-500 mb-1 block">Електронна пошта</label><input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg text-sm focus:border-[#FF6B9E] focus:outline-none" /></div>
                  <div><label className="text-[12px] font-semibold text-gray-500 mb-1 block">Телефон</label><input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg text-sm focus:border-[#FF6B9E] focus:outline-none" /></div>
                  <div><label className="text-[12px] font-semibold text-gray-500 mb-1 block">Часовий пояс (ZoneId)</label><input type="text" value={formData.timeZone} onChange={e => setFormData({...formData, timeZone: e.target.value})} placeholder="Europe/Kyiv" className="w-full p-2 border border-gray-200 rounded-lg text-sm focus:border-[#FF6B9E] focus:outline-none" /></div>

                  <div className="flex gap-2 pt-2">
                    <button onClick={handleSaveProfile} disabled={isSaving} className="flex-1 bg-[#FF6B9E] hover:bg-pink-600 text-white py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm">
                      {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Зберегти
                    </button>
                    <button onClick={() => setIsEditing(false)} className="px-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg flex items-center justify-center"><X className="w-4 h-4" /></button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-gray-600"><Mail className="w-5 h-5 text-gray-400" /><span className="text-sm">{user.email || 'Не вказано'}</span></div>
                  <div className="flex items-center gap-3 text-gray-600"><Phone className="w-5 h-5 text-gray-400" /><span className="text-sm">{user.phoneNumber || 'Не вказано'}</span></div>
                  <div className="flex items-center gap-3 text-gray-600"><Clock className="w-5 h-5 text-gray-400" /><span className="text-sm">{user.timeZone || 'Часовий пояс не вказано'}</span></div>
                </div>
              )}
            </div>

            {/* БЛОК СТАТУСУ STRIPE */}
            {isMyProfile && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-gray-800 mb-4">Фінанси (Stripe)</h2>
                
                {stripeStatus?.isReady ? (
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold text-emerald-800">Акаунт підключено</p>
                      <p className="text-xs text-emerald-700 mt-1">Ви готові приймати оплату за замовлення та отримувати виплати.</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-5 h-5 text-orange-600" />
                      <p className="font-bold text-orange-800">Потрібна реєстрація</p>
                    </div>
                    <p className="text-xs text-orange-700 mb-4 leading-relaxed">
                      Щоб отримувати гроші за виконані замовлення, необхідно налаштувати платіжний профіль у системі Stripe.
                    </p>
                    <button 
                      onClick={handleStripeConnect}
                      disabled={isStripeLoading}
                      className="w-full py-2.5 bg-gradient-to-r from-[#FF9B62] to-[#FF6B9E] text-white text-sm font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                    >
                      {isStripeLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />} 
                      {stripeStatus !== null ? "Продовжити реєстрацію" : "Підключити Stripe"}
                    </button>
                    
                    {stripeStatus !== null && !stripeStatus.isReady && (
                      <div className="mt-4 flex flex-col items-center">
                        <button 
                          onClick={handleStripeSync}
                          disabled={isStripeLoading}
                          className="w-full py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                        >
                          {isStripeLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                          Оновити статус вручну
                        </button>
                        <p className="text-[10px] text-gray-400 mt-2 text-center">
                          Статус оновиться автоматично після завершення реєстрації
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ПРАВА КОЛОНКА */}
          <div className="md:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Навички та Портфоліо</h2>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                {user.skills && user.skills.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {user.skills.map((skill) => (
                      <div key={skill.skillId} className="border border-gray-100 p-4 rounded-xl flex items-center justify-between">
                        <span className="font-semibold text-gray-800">{skill.name}</span>
                        <div className="flex items-center gap-1.5 bg-yellow-50 px-2 py-1 rounded-lg">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-bold text-yellow-700">{skill.averageProficiency.toFixed(1)}</span>
                          <span className="text-xs text-yellow-600 ml-1">({skill.reviewCount})</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm py-4">Навички ще не додані. Виконайте замовлення, щоб отримати оцінки!</p>
                )}
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Відгуки клієнтів</h2>
              <div className="space-y-4">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div key={review.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex gap-4">
               
                      {review.author && (
                        <Link 
                          to={`/profile/${review.author.id}`} 
                          className="w-10 h-10 rounded-full bg-gray-100 shrink-0 overflow-hidden hover:opacity-80 transition-opacity block relative border border-gray-200"
                        >
                          {review.author.avatarUrl ? (
                            <img src={review.author.avatarUrl} alt="Автор" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-blue-50 text-blue-500 flex items-center justify-center font-bold text-sm">
                              U
                            </div>
                          )}
                        </Link>
                      )}
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-200'}`} />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
                      </div>
                      
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-sm">
                    <p className="text-gray-500">У цього користувача ще немає відгуків.</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      <Footer />
      
    </div>
  );
};

export default UserProfilePage;