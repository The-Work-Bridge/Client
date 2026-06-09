import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';

import Input from '@/shared/ui/Input';
import Button from '@/shared/ui/Button';
import { apiClient } from '@/shared/api/apiClient';
import { useAuthStore } from '@/entities/user/model/authStore';

const registerSchema = z.object({
  fullName: z.string().min(2, "Введіть ім'я"),
  email: z.string().email("Некоректний email"),
  password: z.string().min(6, "Мінімум 6 символів"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

const RegisterForm: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setServerError(null);

    try {
 
      const response = await apiClient.post('/auth/register', {
        fullName: data.fullName,
        email: data.email,
        password: data.password
      });

   
      const { token, userId, email } = response.data;
      setAuth(token, userId, email);

   
      navigate('/');
      
    } catch (error: any) {
   
      if (error.response?.status === 409) {
        setServerError('Користувач з такою електронною поштою вже існує.');
      } else if (error.response?.status === 400) {
        setServerError('Перевірте правильність введених даних.');
      } else {
        setServerError('Щось пішло не так. Спробуйте пізніше.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-[18px] animate-in fade-in slide-in-from-top-2 duration-300">
      
    
      {serverError && (
        <div className="p-3 bg-red-50 text-red-500 text-[14px] rounded-[14px] font-medium border border-red-100">
          {serverError}
        </div>
      )}

      <Input 
        placeholder="Повне ім'я" 
        {...register('fullName')} 
        error={errors.fullName?.message} 
      />
      <Input 
        type="email"
        placeholder="Пошта" 
        {...register('email')} 
        error={errors.email?.message} 
      />
      <Input 
        type="password" 
        placeholder="Пароль" 
        {...register('password')} 
        error={errors.password?.message} 
      />
      <div className="pt-1">
        <Button type="submit" isLoading={isLoading}>
          Зареєструватися
        </Button>
      </div>
    </form>
  );
};

export default RegisterForm;