export interface SkillLevelResponse {
  name: string;
  requiredLevel?: number;
}

export interface OrderResponse {
  id: number;
  title: string;
  price: number;
  description: string;
  status: string;
  orderType?: string;
  customerId?: number;
  freelancerId?: number;
  deadline?: string;
  skills?: SkillLevelResponse[];
}

export interface PageOrderResponse {
  content: OrderResponse[];
  totalPages: number;
  totalElements: number;
}

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  avatarUrl?: string;
  timeZone?: string;
  createdAt?: string;
}