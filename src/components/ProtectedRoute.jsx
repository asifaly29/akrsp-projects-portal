import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppAuth } from '@/lib/AppAuth';

export default function ProtectedRoute({ roles, children }) {
  const { user } = useAppAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-akrsp-light p-6">
        <div className="max-w-md text-center bg-white rounded-xl shadow-lg p-10 border border-stone-200">
          <div className="text-4xl mb-3">🔒</div>
          <h1 className="text-xl font-semibold text-akrsp-deep mb-2">Access Restricted</h1>
          <p className="text-sm text-stone-500">Your account does not have permission to view this section.</p>
        </div>
      </div>
    );
  }
  if (children) return children;
  return <Outlet />;
}