
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus, X } from 'lucide-react';
import { orderApi, skillApi } from '@/entities/order/api/orderApi';
import Header from '@/widgets/header/Header'; 
import Footer from '@/widgets/footer/Footer'; 

const createOrderSchema = z.object({
  title: z.string().min(5, "Мінімум 5 символів"),
  description: z.string().min(20, "Опишіть завдання детальніше (мін. 20 символів)"),
  price: z.number().min(1, "Вкажіть бюджет"),
  deadline: z.string().min(1, "Оберіть дату дедлайну"),
});

type CreateOrderValues = z.infer<typeof createOrderSchema>;

interface SelectedSkill {
  skillId: number;
  name: string;
  requiredLevel: number;
}

const CreateOrderPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [skillSearchQuery, setSkillSearchQuery] = useState('');
  const [suggestedSkills, setSuggestedSkills] = useState<any[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<SelectedSkill[]>([]);
  const [isSearchingSkills, setIsSearchingSkills] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<CreateOrderValues>({
    resolver: zodResolver(createOrderSchema)
  });

  useEffect(() => {
    const searchSkillsDb = async () => {
      if (skillSearchQuery.length < 2) { setSuggestedSkills([]); return; }
      setIsSearchingSkills(true);
      try {
        const skills = await skillApi.searchSkills(skillSearchQuery);
        setSuggestedSkills(skills);
      } catch (e) { console.error(e); } finally { setIsSearchingSkills(false); }
    };
    const timeoutId = setTimeout(() => searchSkillsDb(), 300);
    return () => clearTimeout(timeoutId);
  }, [skillSearchQuery]);

  const addSkill = (skill: any) => {
    if (!selectedSkills.find(s => s.skillId === skill.id)) {
      setSelectedSkills([...selectedSkills, { skillId: skill.id, name: skill.skillName, requiredLevel: 1 }]);
    }
    setSkillSearchQuery(''); setSuggestedSkills([]);
  };
  const removeSkill = (skillId: number) => setSelectedSkills(selectedSkills.filter(s => s.skillId !== skillId));
  const updateSkillLevel = (skillId: number, level: number) => setSelectedSkills(selectedSkills.map(s => s.skillId === skillId ? { ...s, requiredLevel: level } : s));

  const onSubmit = async (data: CreateOrderValues) => {
    setIsLoading(true); setServerError(null);
    try {
      const payload = {
        title: data.title,
        price: data.price,
        description: data.description,
        deadline: new Date(data.deadline).toISOString().split('.')[0] + 'Z', 
        skills: selectedSkills.map(s => ({ skillId: s.skillId, requiredLevel: s.requiredLevel }))
      };
      const newOrder = await orderApi.createOrder(payload);
      navigate(`/order/${newOrder.id}`);
    } catch (e: any) {
      setServerError(e.response?.data?.message || "Помилка сервера.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full bg-[#F9FAFB] min-h-screen flex flex-col">
    
      <Header />

     
      <div className="flex-1 w-full bg-white relative z-10 py-10 sm:py-16">

        <div 
          className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,155,106,0.25)_1.5px,rgba(255,107,158,0.12)_1.5px,transparent_2px)] [background-size:26px_26px] pointer-events-none z-0"
        />

        <div className="max-w-200 mx-auto px-4 sm:px-8 w-full relative z-10">
          <h1 className="text-[32px] sm:text-[40px] font-bold text-[#111827] mb-2 leading-tight">
            Опублікувати замовлення
          </h1>
          <p className="text-[#6B7280] text-[16px] mb-8">
            Опишіть завдання та знайдіть ідеального виконавця для вашого проєкту.
          </p>
          
          {serverError && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl">{serverError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 sm:p-10 rounded-[24px] border border-[#E5E7EB] shadow-sm space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <label className="block text-[14px] font-semibold text-[#111827] mb-2">Назва проєкту</label>
                <input {...register('title')} className="w-full h-[48px] px-4 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] outline-none bg-[#F9FAFB]" />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
              </div>
              <div>
                <label className="block text-[14px] font-semibold text-[#111827] mb-2">Бюджет (₴)</label>
                <input type="number" {...register('price', { valueAsNumber: true })} className="w-full h-[48px] px-4 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] outline-none bg-[#F9FAFB]" />
                {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">Кінцевий термін (Deadline)</label>
              <input type="date" {...register('deadline')} className="w-full h-[48px] px-4 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] outline-none bg-[#F9FAFB] cursor-pointer text-gray-700" />
              {errors.deadline && <p className="text-red-500 text-xs mt-1">{errors.deadline.message}</p>}
            </div>

            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">Потрібні навички</label>
              <div className="relative mb-4">
                <input type="text" value={skillSearchQuery} onChange={(e) => setSkillSearchQuery(e.target.value)} placeholder="Почніть вводити навичку..." className="w-full h-[48px] px-4 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] outline-none bg-[#F9FAFB]" />
                {isSearchingSkills && <Loader2 className="absolute right-4 top-3.5 w-5 h-5 animate-spin text-gray-400" />}
                {suggestedSkills.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-[#E5E7EB] rounded-xl shadow-lg max-h-[200px] overflow-y-auto">
                    {suggestedSkills.map(skill => (
                      <div key={skill.id} onClick={() => addSkill(skill)} className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-[14px] font-medium flex justify-between items-center">
                        {skill.skillName} <Plus className="w-4 h-4 text-gray-400" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {selectedSkills.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedSkills.map((skill) => (
                    <div key={skill.skillId} className="flex items-center justify-between p-3 bg-white border border-[#E5E7EB] rounded-xl shadow-sm">
                      <span className="font-semibold text-[14px] text-[#111827]">{skill.name}</span>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] text-gray-500">Lvl:</span>
                          <input type="number" min="1" max="10" value={skill.requiredLevel} onChange={(e) => updateSkillLevel(skill.skillId, Number(e.target.value))} className="w-14 h-8 px-2 text-center rounded-lg border border-[#E5E7EB] outline-none" />
                        </div>
                        <button type="button" onClick={() => removeSkill(skill.skillId)} className="text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">Детальний опис</label>
              <textarea {...register('description')} rows={6} placeholder="Опишіть усі деталі..." className="w-full p-4 rounded-xl border border-[#E5E7EB] focus:ring-2 focus:ring-[#FF6B9E] outline-none bg-[#F9FAFB] resize-none" />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
            </div>

            <div className="pt-4 border-t border-[#E5E7EB]">
              <button type="submit" disabled={isLoading} className="w-full h-[56px] rounded-xl text-white font-bold bg-[#111827] hover:bg-gray-800 transition-colors flex items-center justify-center shadow-sm">
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Створити замовлення"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CreateOrderPage;