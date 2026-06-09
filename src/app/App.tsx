import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/entities/user/model/authStore';

import HomePage from '@/pages/home/HomePage';
import LoginPage from '@/pages/login/LoginPage';     
import RegisterPage from '@/pages/register/RegisterPage';
import SearchPage from '@/pages/search/SearchPage';

import OrderDetailsPage from '@/pages/order-details/OrderDetailsPage';
import CreateOrderPage from '@/pages/create-order/CreateOrderPage';
import WorkspaceChatPage from '@/pages/workspace/WorkspaceChatPage';
import MyOrdersPage from '@/pages/my-orders/MyOrdersPage';

import AuthLayout from '@/widgets/auth-layout/AuthLayout';
import ChatsPage from '@/pages/chats/ChatsPage';
import UserProfilePage from '@/pages/profile/UserProfilePage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};


const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/login" 
          element={
            <GuestRoute>
              <AuthLayout>
                <LoginPage />
              </AuthLayout>
            </GuestRoute>
          } 
        />
        <Route 
          path="/register" 
          element={
            <GuestRoute>
              <AuthLayout>
                <RegisterPage />
              </AuthLayout>
            </GuestRoute>
          } 
        />

        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/order/:id" element={<OrderDetailsPage />} />

        <Route 
          path="/create-order" 
          element={
            <ProtectedRoute>
              <CreateOrderPage />
            </ProtectedRoute>
          } 
        />
        <Route path="/chats" element={<ChatsPage />} />
        <Route path="/workspace/:id" element={<WorkspaceChatPage />} />
        <Route path="/profile/:id" element={<UserProfilePage />} />
        <Route path="/my-orders" element={<MyOrdersPage />} />
      
      </Routes>
    </BrowserRouter>
  );
}