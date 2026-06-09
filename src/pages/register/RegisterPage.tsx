import React from "react";
import { Link } from "react-router-dom";
import RegisterForm from "@/features/auth/ui/RegisterForm";

const RegisterPage: React.FC = () => {
  return (
    <div className="animate-in fade-in duration-500">

    
      <h2 className="text-[32px] font-bold text-[#111827] mb-2 tracking-tight">
        Створити новий акаунт
      </h2>

      <p className="text-[16px] text-[#4B5563] mb-8">
        Вже маєте акаунт?{" "}
        <Link
          to="/login"
          className="text-[#111827] underline decoration-1 underline-offset-4 hover:opacity-80 transition"
        >
          Увійти
        </Link>
      </p>

      
      <div className="space-y-6">
        <div className="p-6 border border-[#E5E7EB] rounded-2xl bg-white shadow-sm">
          <RegisterForm />
        </div>
      </div>
      
    </div>
  );
};

export default RegisterPage;