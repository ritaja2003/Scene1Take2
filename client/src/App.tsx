import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { PublicLayout, ScrollManager } from './components/layout/PublicLayout';
import { GuestRoute, ProtectedRoute } from './routes/guards';
import { FullPageLoader } from './components/ui/Spinner';
import Landing from './pages/Landing';

const Signup = lazy(() => import('./pages/Signup'));
const Login = lazy(() => import('./pages/Login'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const ProfessionSetup = lazy(() => import('./pages/ProfessionSetup'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const EditProfile = lazy(() => import('./pages/EditProfile'));
const Explore = lazy(() => import('./pages/Explore'));
const Settings = lazy(() => import('./pages/Settings'));
const About = lazy(() => import('./pages/legal/About'));
const Contact = lazy(() => import('./pages/legal/Contact'));
const Privacy = lazy(() => import('./pages/legal/Privacy'));
const Terms = lazy(() => import('./pages/legal/Terms'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<FullPageLoader />}>
        <Routes>
          <Route element={<PublicLayout transparentNav />}>
            <Route index element={<Landing />} />
            <Route path="explore" element={<Explore />} />
            <Route path="p/:username" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          </Route>

          <Route element={<PublicLayout />}>
            <Route path="profile/edit" element={<ProtectedRoute onboarded><EditProfile /></ProtectedRoute>} />
            <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
          </Route>

          <Route path="signup" element={<GuestRoute><Signup /></GuestRoute>} />
          <Route path="login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
          <Route path="onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          <Route path="onboarding/:profession" element={<ProtectedRoute onboarded><ProfessionSetup /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
