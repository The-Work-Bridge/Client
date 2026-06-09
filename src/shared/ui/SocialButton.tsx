import React from 'react';
import { cn } from '@/shared/lib/utils';


interface SocialButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ElementType;
  text: string;
  variant: 'facebook' | 'google' | 'apple';
}

const SocialButton: React.FC<SocialButtonProps> = ({ icon: Icon, text, variant, className, ...props }) => {
  const styles = {
    facebook: "bg-[#45619D] text-white hover:bg-[#3b5388] border border-transparent",
    google: "bg-white text-gray-700 border border-[#D1D5DB] hover:bg-gray-50",
    apple: "bg-white text-[#111827] border border-[#D1D5DB] hover:bg-gray-50"
  };

  return (
    <button 
      className={cn(
        "relative flex items-center justify-center w-full h-[52px] rounded-[14px] text-[15px] font-semibold transition-colors duration-200", 
        styles[variant], 
        className
      )}
      {...props}
    >
      <div className="absolute left-[18px] flex items-center justify-center">
        <Icon />
      </div>
      <span>{text}</span>
    </button>
  );
};

export default SocialButton;