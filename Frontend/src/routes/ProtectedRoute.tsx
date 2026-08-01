import React, { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import LoginScreen from '../components/LoginScreen';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading, login } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mesh">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004ac6]"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={(user) => login(user.fullName || (user as any).name || '', user.role)} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
