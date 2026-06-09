import React from 'react';
import { Check } from 'lucide-react';
import { CustomCheck } from '@/shared/ui/icons';
interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex bg-white font-sans text-[#111827]">
    
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#1E1E1E]">
        <img 
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1471&q=80" 
          alt="WorkBridge Freelancer" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
      
       <div
          className="absolute inset-0 mix-blend-hard-light opacity-50"
          style={{
            background: `linear-gradient(
              to bottom,
              rgba(253, 156, 53, 1) 0%,
              rgba(255, 18, 162, 0.6) 34%,
              rgba(115, 115, 115, 0) 100%
            )`,
          }}
        />
        
        <div className="relative z-10 p-[60px] flex flex-col justify-center text-white w-full max-w-[600px] mx-auto">
          <h1 className="text-[46px] font-bold mb-[44px] leading-tight tracking-tight">Success starts here</h1>
          <ul className="space-y-[26px] text-[20px] font-medium tracking-wide">
            <li className="flex items-center gap-[18px]">
              <CustomCheck />
              <span>Більше 100 категорій</span>
            </li>
            <li className="flex items-center gap-[18px]">
              <CustomCheck />
              <span>Якісна робота, виконана швидше</span>
            </li>
            <li className="flex items-start gap-[18px]">
              <div className="mt-1"><CustomCheck /></div>
              <span className="leading-[1.4]">Доступ до таланту та бізнесу<br/>по всьому світу</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Права панель */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-[420px]">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;