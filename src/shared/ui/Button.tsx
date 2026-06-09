import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'social' | 'facebook';
  icon?: React.ElementType;
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className, type = 'button', icon: Icon, isLoading, ...props }) => {
  const baseStyles = "w-full py-3.5 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-pink disabled:opacity-70 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-linear-to-r from-brand-orange to-brand-pink text-white shadow-md hover:shadow-lg hover:opacity-90",
    social: "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50",
    facebook: "bg-[#4267B2] text-white hover:bg-[#3b5998]",
  };

  return (
    <button type={type} disabled={isLoading} className={cn(baseStyles, variants[variant], className)} {...props}>
      {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : Icon && <Icon className="w-5 h-5" />}
      {children}
    </button>
  );
};


export default Button;