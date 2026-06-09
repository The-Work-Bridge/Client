import React, { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { Loader2 } from 'lucide-react';

interface CheckoutFormProps {
  onSuccess: () => void;
}

export const CheckoutForm = ({ onSuccess }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return; 
    }

    setIsProcessing(true);
    setErrorMessage(null);

    
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required', 
    });

    if (error) {
      
      setErrorMessage(error.message || 'Виникла помилка під час оплати.');
    } else if (paymentIntent && paymentIntent.status === 'requires_capture') {
      
      alert('Оплата успішно заморожена (холдована)!');
      onSuccess();
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      
      {errorMessage && (
        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">
          {errorMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={isProcessing || !stripe || !elements}
        className="w-full py-3 px-4 bg-gradient-to-r from-[#FF9B62] to-[#FF6B9E] text-white rounded-xl font-semibold shadow-md hover:opacity-90 transition-opacity flex items-center justify-center disabled:opacity-50"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Обробка...
          </>
        ) : (
          'Оплатити'
        )}
      </button>
    </form>
  );
};