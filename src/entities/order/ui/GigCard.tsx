

import React, { useState, useEffect } from 'react';
import type { OrderResponse, UserResponse } from '../model/types';
import { Calendar, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from "@/shared/api/apiClient"; 

interface GigCardProps {
  order: OrderResponse;
}

const GigCard: React.FC<GigCardProps> = ({ order }) => {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserResponse | null>(null);
  
  const displayUserId = order.freelancerId || order.customerId;
  const isFreelancer = !!order.freelancerId;

  useEffect(() => {
    if (!displayUserId) return;

    const fetchUserData = async () => {
      try {
        const response = await apiClient.get<UserResponse>(`/user/${displayUserId}`);
        setUserProfile(response.data);
      } catch (error) {
        console.error(`Не вдалося завантажити профіль користувача з ID ${displayUserId}:`, error);
      }
    };

    fetchUserData();
  }, [displayUserId]);
  
  const displayUserName = userProfile?.fullName 
    ? userProfile.fullName 
    : isFreelancer 
      ? `Фрілансер #${order.freelancerId}` 
      : `Клієнт #${order.customerId}`;
  const formattedDeadline = order.deadline 
    ? new Date(order.deadline).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short', year: 'numeric' }) 
    : null;

  return (
    <div   
      onClick={() => navigate(`/order/${order.id}`)} 
      className="min-w-[280px] w-[280px] sm:min-w-[300px] sm:w-[300px] bg-white border border-[#E5E7EB] rounded-[16px] group cursor-pointer hover:shadow-[0_12px_30px_rgba(0,0,0,0.10)] transition-all duration-300 flex flex-col p-5"
    >
      <div className="flex items-start justify-between gap-2 mb-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-r from-orange-100 to-pink-100 flex items-center justify-center font-bold text-[#FF6B9E] text-xs shadow-inner overflow-hidden">
            {userProfile?.avatarUrl ? (
              <img src={userProfile.avatarUrl} alt={displayUserName} className="w-full h-full object-cover" />
            ) : (
              typeof displayUserId === 'number' ? `К${displayUserId}` : 'К'
            )}
          </div>
          <div className="overflow-hidden">
            <p className="text-[14px] font-semibold text-[#111827] leading-tight mb-0.5 truncate" title={displayUserName}>
              {displayUserName}
            </p>
            <div className="flex items-center gap-1.5">
              {order.orderType && (
                <>
                  <span className="text-[11px] text-[#E5E7EB]">•</span>
                  <span className="text-[11px] font-medium text-[#FF6B9E] uppercase tracking-wider">{order.orderType}</span>
                </>
              )}
            </div>
          </div>
        </div>
        {order.status === 'READY' && (
          <div className="bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shrink-0">
            Доступно
          </div>
        )}
      </div>
      <div className="flex flex-col flex-1">
        <h3 className="text-[15px] font-semibold text-[#111827] leading-snug mb-2 group-hover:text-[#FF6B9E] transition-colors line-clamp-2">
          {order.title}
        </h3>
        
        {order.description && (
          <p className="text-[13px] text-[#6B7280] line-clamp-3 mb-4 leading-relaxed">
            {order.description}
          </p>
        )}

        {order.skills && order.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {order.skills.slice(0, 3).map((skill, idx) => (
              <span key={idx} className="bg-gray-100 text-gray-700 text-[11px] font-medium px-2 py-1 rounded-md">
                {skill.name} {skill.requiredLevel ? `(Рівень ${skill.requiredLevel})` : ''}
              </span>
            ))}
            {order.skills.length > 3 && (
              <span className="bg-gray-50 border border-gray-200 text-gray-500 text-[11px] font-medium px-2 py-1 rounded-md">
                +{order.skills.length - 3}
              </span>
            )}
          </div>
        )}
        <div className="mt-auto pt-2">
          {formattedDeadline && (
            <div className="flex items-center gap-1.5 text-[12px] text-[#6B7280] mb-3">
              <Calendar className="w-3.5 h-3.5" />
              <span>Термін: <span className="font-medium text-[#111827]">{formattedDeadline}</span></span>
            </div>
          )}

          <div className="flex items-end border-t border-[#F3F4F6] pt-3">
  
            <div className="ml-auto flex flex-col items-end">
              <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider">
                Бюджет від
              </span>
              <span className="text-[18px] font-bold text-[#111827]">
                ${order.price?.toLocaleString() || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GigCard;