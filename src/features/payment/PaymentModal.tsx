import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { CheckoutForm } from './CheckoutForm';
import { paymentApi } from '@/entities/payment/paymentApi';
import { X, Loader2 } from 'lucide-react';


const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;

if (!stripeKey) {
  throw new Error('VITE_STRIPE_PUBLIC_KEY is not defined');
}

const stripePromise = loadStripe(stripeKey);

interface PaymentModalProps {
  paymentId: number;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

export const PaymentModal = ({ paymentId, isOpen, onClose, onPaymentSuccess }: PaymentModalProps) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen && paymentId) {
      setIsLoading(true);

      paymentApi.processPayment(paymentId)
        .then((res) => setClientSecret(res.clientSecret))
        .catch((err) => {
          console.error("Не вдалося ініціалізувати платіж", err);
          alert("Помилка підключення до платіжної системи");
          onClose();
        })
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, paymentId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 relative">
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-xl font-bold text-gray-900 mb-6">Оплата замовлення</h2>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-10 h-10 animate-spin text-[#FF6B9E]" />
            <p className="text-gray-500 mt-4 text-sm">Ініціалізація платежу безпеки...</p>
          </div>
        ) : clientSecret ? (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm 
              onSuccess={() => {
                onPaymentSuccess();
                onClose();
              }} 
            />
          </Elements>
        ) : (
          <div className="text-center text-red-500 py-8">
            Не вдалося завантажити форму оплати.
          </div>
        )}
      </div>
    </div>
  );
};