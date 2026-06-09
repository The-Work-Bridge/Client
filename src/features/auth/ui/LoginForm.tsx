import React, { useState } from 'react';

import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom'; 
import { apiClient } from '@/shared/api/apiClient';
import { useAuthStore } from '@/entities/user/model/authStore';
import Input from '@/shared/ui/Input';
import Button from '@/shared/ui/Button';
import type { LoginFormValues } from '../model/schemas';


export const LoginForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>(/* ... */);

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setServerError(null);

    try {
      const response = await apiClient.post('/auth/login', {
        email: data.email,
        password: data.password
      });


      const { token, userId, email } = response.data;
      setAuth(token, userId, email);

      navigate('/');
      
    } catch (error: any) {
    
      if (error.response?.status === 401 || error.response?.status === 404) {
        setServerError('Невірна електронна пошта або пароль');
      } else {
        setServerError('Щось пішло не так. Спробуйте пізніше.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-[18px]">
    
      {serverError && (
        <div className="p-3 bg-red-50 text-red-500 text-sm rounded-[14px]">
          {serverError}
        </div>
      )}

    
      <Input placeholder="Пошта" {...register('email')} error={errors.email?.message} />
      <Input type="password" placeholder="Пароль" {...register('password')} error={errors.password?.message} />
      
      <Button type="submit" isLoading={isLoading}>Продовжити</Button>
    </form>
  );
};

export default LoginForm;