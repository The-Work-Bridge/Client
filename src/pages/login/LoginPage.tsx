import React from 'react';
import LoginForm from '@/features/auth/ui/LoginForm';
import { Link } from 'react-router-dom'; 

const LoginPage: React.FC = () => {
  return (
    <div className="animate-in fade-in duration-500">
      <h2 className="text-[32px] font-bold text-[#111827] mb-2 tracking-tight">Sign in to your account</h2>
      <p className="text-[16px] text-[#4B5563] mb-[32px]">
       Немає облікового запису?{' '}
       
        <Link to="/register" className="text-[#111827] underline decoration-1 underline-offset-4 hover:opacity-80 transition-opacity font-medium">
         Дo реєстрації
        </Link>
      </p>



      <LoginForm />

      <div className="mt-[28px] text-center">
        <button className="text-[#6B7280] underline decoration-1 underline-offset-4 text-[14px] hover:text-[#111827] transition-colors">
          Забули пароль?
        </button>
      </div>
    </div>
  );
};
export default LoginPage;