import React from 'react';
import { cn } from '@/shared/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type = "text", error, ...props }, ref) => (
  <div className="w-full">
    <input
      type={type}
      className={cn(
        "w-full px-4 py-3.5 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-pink focus:border-transparent transition-all",
        error && "border-red-500 focus:ring-red-500",
        className
      )}
      ref={ref}
      {...props}
    />
    {error && <p className="mt-1 text-sm text-red-500 text-left">{error}</p>}
  </div>
));
Input.displayName = "Input";

export default Input;