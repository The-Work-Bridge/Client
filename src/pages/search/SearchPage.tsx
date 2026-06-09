import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, ChevronRight, ChevronLeft, X, Plus } from 'lucide-react';
import { orderApi, skillApi } from '@/entities/order/api/orderApi';
import type { OrderResponse } from '@/entities/order/model/types';
import GigCard from '@/entities/order/ui/GigCard';
import Header from '@/widgets/header/Header'; 
import Footer from '@/widgets/footer/Footer'; 

interface SelectedSkill {
  skillId: number;
  name: string;
  minLevel?: number;
  maxLevel?: number;
}

const ITEMS_PER_PAGE = 12;

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
 
  const urlQuery = searchParams.get('q') || '';
  const urlMinPrice = searchParams.get('minPrice') || '';
  const urlMaxPrice = searchParams.get('maxPrice') || '';
  const urlMinDeadline = searchParams.get('minDeadline') || ''; 
  const urlMaxDeadline = searchParams.get('maxDeadline') || ''; 
  const urlSort = searchParams.get('sort') || '';
  const urlSkills = searchParams.get('skills') || '';
  const urlPage = Number(searchParams.get('page')) || 1;

  const initialSkills: SelectedSkill[] = urlSkills ? urlSkills.split(',').map(s => {
    const [id, name, min, max] = s.split('-');
    return {
      skillId: Number(id),
      name: name,
      minLevel: min ? Number(min) : undefined,
      maxLevel: max ? Number(max) : undefined
    };
  }) : [];

  const [localMinPrice, setLocalMinPrice] = useState(urlMinPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(urlMaxPrice);
  const [localMinDeadline, setLocalMinDeadline] = useState(urlMinDeadline); 
  const [localMaxDeadline, setLocalMaxDeadline] = useState(urlMaxDeadline); 
  const [selectedSkills, setSelectedSkills] = useState<SelectedSkill[]>(initialSkills);

  const [skillSearchQuery, setSkillSearchQuery] = useState('');
  const [suggestedSkills, setSuggestedSkills] = useState<any[]>([]);
  const [isSearchingSkills, setIsSearchingSkills] = useState(false);

  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLocalMinPrice(urlMinPrice);
    setLocalMaxPrice(urlMaxPrice);
    setLocalMinDeadline(urlMinDeadline); 
    setLocalMaxDeadline(urlMaxDeadline); 
  }, [urlMinPrice, urlMaxPrice, urlMinDeadline, urlMaxDeadline]);

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await orderApi.searchOrders(
          urlQuery, 
          urlPage - 1, 
          ITEMS_PER_PAGE, 
          { 
            minPrice: urlMinPrice ? Number(urlMinPrice) : undefined,
            maxPrice: urlMaxPrice ? Number(urlMaxPrice) : undefined,
            minDeadline: urlMinDeadline ? `${urlMinDeadline}T00:00:00Z` : undefined, 
            maxDeadline: urlMaxDeadline ? `${urlMaxDeadline}T23:59:59Z` : undefined, 
            skills: initialSkills,
            status: 'CREATED' 
          },
          urlSort
        );
        setOrders(data.content || []);
        setTotalPages(data.totalPages || 1);
        setTotalElements(data.totalElements || 0);
      } catch (err) {
        setError('Помилка пошуку. Сервер недоступний.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchResults();
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [urlQuery, urlMinPrice, urlMaxPrice, urlMinDeadline, urlMaxDeadline, urlSort, urlSkills, urlPage]);

  useEffect(() => {
    const searchSkillsDb = async () => {
      if (skillSearchQuery.length < 2) {
        setSuggestedSkills([]);
        return;
      }
      setIsSearchingSkills(true);
      try {
        const skills = await skillApi.searchSkills(skillSearchQuery);
        setSuggestedSkills(skills);
      } catch (e) {
        console.error("Не вдалося знайти навички");
      } finally {
        setIsSearchingSkills(false);
      }
    };
    
    const timeoutId = setTimeout(() => searchSkillsDb(), 500);
    return () => clearTimeout(timeoutId);
  }, [skillSearchQuery]);

  const addSkill = (skill: any) => {
    if (!selectedSkills.find(s => s.skillId === skill.id)) {
      setSelectedSkills([...selectedSkills, { skillId: skill.id, name: skill.skillName }]);
    }
    setSkillSearchQuery('');
    setSuggestedSkills([]);
  };

  const removeSkill = (skillId: number) => {
    setSelectedSkills(selectedSkills.filter(s => s.skillId !== skillId));
  };

  const updateSkillLevel = (skillId: number, field: 'minLevel' | 'maxLevel', value: string) => {
    setSelectedSkills(selectedSkills.map(s => {
      if (s.skillId === skillId) {
        return { ...s, [field]: value ? Number(value) : undefined };
      }
      return s;
    }));
  };

  const handlePageChange = (pageNumber: number) => {
    const params = new URLSearchParams(searchParams);
    if (pageNumber > 1) {
      params.set('page', String(pageNumber));
    } else {
      params.delete('page');
    }
    setSearchParams(params);
  };

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams);
    if (localMinPrice) params.set('minPrice', localMinPrice); else params.delete('minPrice');
    if (localMaxPrice) params.set('maxPrice', localMaxPrice); else params.delete('maxPrice');
    if (localMinDeadline) params.set('minDeadline', localMinDeadline); else params.delete('minDeadline');
    if (localMaxDeadline) params.set('maxDeadline', localMaxDeadline); else params.delete('maxDeadline');

    const skillsString = selectedSkills.map(s => `${s.skillId}-${s.name}-${s.minLevel || ''}-${s.maxLevel || ''}`).join(',');
    if (skillsString) params.set('skills', skillsString); else params.delete('skills');

    params.delete('page');
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams(urlQuery ? `q=${urlQuery}` : ''));
    setSelectedSkills([]);
    setLocalMinDeadline('');
    setLocalMaxDeadline('');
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
            <span className="text-[#111827]">Результати пошуку</span>
          </div>

          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-[32px] sm:text-[40px] font-bold text-[#111827] leading-tight">
                {urlQuery ? `Запит: "${urlQuery}"` : "Всі послуги"}
              </h1>
              <p className="text-[#6B7280] text-[16px] mt-2">{totalElements} послуг знайдено</p>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            
            <aside className="w-full lg:w-[320px] shrink-0">
              <div className="bg-white border border-[#E5E7EB] rounded-[24px] p-6 sticky top-24 shadow-sm">
                
                <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                  <h2 className="text-[18px] font-bold text-[#111827]">Фільтри</h2>
                  <button onClick={clearFilters} className="text-[13px] font-semibold text-[#FF6B9E] hover:underline">
                    Скинути все
                  </button>
                </div>

                <div className="space-y-8">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#111827] mb-3">Потрібні навички</h3>
                    <div className="relative mb-4">
                      <input 
                        type="text" 
                        value={skillSearchQuery}
                        onChange={(e) => setSkillSearchQuery(e.target.value)}
                        placeholder="Введіть навичку (напр. Figma)" 
                        className="w-full h-[44px] px-4 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] focus:outline-none text-[14px]"
                      />
                      {isSearchingSkills && <Loader2 className="absolute right-3 top-3 w-5 h-5 animate-spin text-gray-400" />}
                      
                      {suggestedSkills.length > 0 && (
                        <div className="absolute z-10 w-full mt-2 bg-white border border-[#E5E7EB] rounded-xl shadow-lg max-h-[200px] overflow-y-auto">
                          {suggestedSkills.map(skill => (
                            <div 
                              key={skill.id} 
                              onClick={() => addSkill(skill)}
                              className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-[14px] font-medium text-[#111827] flex justify-between items-center"
                            >
                              {skill.skillName}
                              <Plus className="w-4 h-4 text-gray-400" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      {selectedSkills.map((skill) => (
                        <div key={skill.skillId} className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-3">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-semibold text-[14px] text-[#111827]">{skill.name}</span>
                            <button onClick={() => removeSkill(skill.skillId)} className="text-gray-400 hover:text-red-500">
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex gap-2">
                            <input 
                              type="number" placeholder="Min Lvl" min="1" max="10"
                              value={skill.minLevel || ''} 
                              onChange={(e) => updateSkillLevel(skill.skillId, 'minLevel', e.target.value)}
                              className="w-full h-[36px] px-2 rounded-lg border border-[#E5E7EB] text-[13px] focus:outline-none focus:border-[#FF6B9E]"
                            />
                            <input 
                              type="number" placeholder="Max Lvl" min="1" max="10"
                              value={skill.maxLevel || ''} 
                              onChange={(e) => updateSkillLevel(skill.skillId, 'maxLevel', e.target.value)}
                              className="w-full h-[36px] px-2 rounded-lg border border-[#E5E7EB] text-[13px] focus:outline-none focus:border-[#FF6B9E]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[15px] font-semibold text-[#111827] mb-3">Бюджет (₴)</h3>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" placeholder="Від" value={localMinPrice} onChange={(e) => setLocalMinPrice(e.target.value)}
                        className="w-full h-[44px] px-3 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] focus:outline-none text-[14px]"
                      />
                      <span className="text-gray-400">-</span>
                      <input 
                        type="number" placeholder="До" value={localMaxPrice} onChange={(e) => setLocalMaxPrice(e.target.value)}
                        className="w-full h-[44px] px-3 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] focus:outline-none text-[14px]"
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[15px] font-semibold text-[#111827] mb-3">Дедлайн</h3>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] text-[#6B7280] w-7 shrink-0">Від:</span>
                        <input 
                          type="date" 
                          value={localMinDeadline} 
                          onChange={(e) => setLocalMinDeadline(e.target.value)}
                          className="w-full h-[44px] px-3 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] focus:outline-none text-[14px] bg-white text-gray-700 cursor-pointer"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] text-[#6B7280] w-7 shrink-0">До:</span>
                        <input 
                          type="date" 
                          value={localMaxDeadline} 
                          onChange={(e) => setLocalMaxDeadline(e.target.value)}
                          className="w-full h-[44px] px-3 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] focus:outline-none text-[14px] bg-white text-gray-700 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => applyFilters()}
                    className="w-full h-[50px] bg-[#111827] text-white rounded-xl font-bold text-[15px] hover:bg-gray-800 transition-colors shadow-sm"
                  >
                    Застосувати фільтри
                  </button>
                </div>
              </div>
            </aside>

            <main className="flex-1 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-6">
                  <span className="text-[14px] text-[#6B7280] font-medium hidden sm:block"></span>
                  <div className="flex items-center gap-3 ml-auto">
                    <label className="text-[14px] text-[#4B5563] font-medium hidden sm:block">Сортувати:</label>
                    <select 
                      value={urlSort} 
                      onChange={(e) => {
                        const params = new URLSearchParams(searchParams);
                        if (e.target.value) params.set('sort', e.target.value); else params.delete('sort');
                        params.delete('page');
                        setSearchParams(params);
                      }}
                      className="h-[44px] px-4 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] font-medium focus:ring-2 focus:ring-[#FF6B9E] focus:outline-none text-[14px] cursor-pointer shadow-sm"
                    >
                      <option value="">Релевантність</option>
                      <option value="price,asc">Найдешевші</option>
                      <option value="price,desc">Найдорожчі</option>
                    </select>
                  </div>
                </div>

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
                    <h3 className="text-[20px] font-bold text-[#111827] mb-2">Нічого не знайдено</h3>
                    <p className="text-[#6B7280]">Змініть критерії або видаліть навички.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {orders.map((order) => (
                      <div key={order.id} className="w-full flex justify-center">
                         <GigCard order={order} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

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
      </div>

      <Footer />
    </div>
  );
};

export default SearchPage;