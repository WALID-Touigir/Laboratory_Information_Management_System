import React, { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LimsRole } from '../types';

interface RoleRouteProps {
  allowedRoles: LimsRole[];
  children: ReactNode;
  fallback?: ReactNode;
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ allowedRoles, children, fallback }) => {
  const { role } = useAuth();

  if (!role || !allowedRoles.includes(role)) {
    return (
      fallback || (
        <div className="p-8 text-center bg-red-50 border border-red-200 rounded-xl text-red-700 max-w-lg mx-auto mt-12">
          <h2 className="text-sm font-bold uppercase tracking-wider">Access Denied</h2>
          <p className="mt-2 text-xs">You do not have the necessary security credentials to view this terminal context.</p>
        </div>
      )
    );
  }

  return <>{children}</>;
};

export default RoleRoute;
