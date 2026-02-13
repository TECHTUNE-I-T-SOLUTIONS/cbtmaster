import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { useHydration } from '@/hooks/useHydration';

export const ProtectedRoute = ({ role }: { role?: 'student' | 'admin' }) => {
  const isHydrated = useHydration()
  const { isAuthenticated, user } = useAuthStore()

  // Wait for Zustand to hydrate from localStorage before checking auth
  if (!isHydrated) {
    return <div>Loading...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role?.toLowerCase() !== role?.toLowerCase()) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
