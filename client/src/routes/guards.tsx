import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { homeFor, useAuth } from '../context/AuthContext';
import { FullPageLoader } from '../components/ui/Spinner';

/** Requires a full session. `onboarded` additionally requires completed onboarding. */
export function ProtectedRoute({ children, onboarded = false }: { children: ReactNode; onboarded?: boolean }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (onboarded && !user.onboardingComplete) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

/** Sends already-signed-in users away from login/signup. */
export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (user) return <Navigate to={homeFor(user)} replace />;
  return <>{children}</>;
}
