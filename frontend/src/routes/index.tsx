import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { ErrorBoundary } from '@/components/ErrorBoundary';

// Public Pages
import { LandingPage } from '@/pages/public/LandingPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { PricingPage } from '@/pages/public/PricingPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import ErrorPage from '@/pages/public/ErrorPage';

// Auth Pages
import { LoginPage } from '@/pages/auth/student/LoginPage';
import { SignupPage } from '@/pages/auth/student/SignupPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { AdminLoginPage } from '@/pages/auth/admin/AdminLoginPage';
import { AdminSignupPage } from '@/pages/auth/admin/AdminSignupPage';

// Student Pages
import { StudentDashboard } from '@/pages/student/Dashboard';
import { ExamsPage } from '@/pages/student/Exams';
import { ExamEngine } from '@/pages/student/ExamEngine';
import { ResultsPage } from '@/pages/student/Results';
import { SubjectsPage } from '@/pages/student/Subjects';
import { ProfilePage } from '@/pages/student/Profile';
import { SettingsPage } from '@/pages/student/Settings';

// Admin Pages
import { AdminDashboard } from '@/pages/admin/Dashboard';
import { AdminStudents } from '@/pages/admin/Students';
import { AdminSubjects } from '@/pages/admin/Subjects';
import { AdminQuestions } from '@/pages/admin/Questions';
import { AdminExams } from '@/pages/admin/Exams';
import { AdminLogs } from '@/pages/admin/Logs';
import { AdminSecurity } from '@/pages/admin/Security';

const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/about',
    element: <AboutPage />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/pricing',
    element: <PricingPage />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/contact',
    element: <ContactPage />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/login',
    element: <LoginPage />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/signup',
    element: <SignupPage />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage role="student" />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/admin/signup',
    element: <AdminSignupPage />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    path: '/admin/forgot-password',
    element: <ForgotPasswordPage role="admin" />,
    errorElement: <ErrorPage statusCode={500} />,
  },
  {
    element: <ProtectedRoute role="student" />,
    errorElement: <ErrorPage statusCode={500} />,
    children: [
      {
        path: '/dashboard',
        element: <StudentDashboard />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/exams',
        element: <ExamsPage />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/exam/:id',
        element: <ExamEngine />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/results',
        element: <ResultsPage />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/subjects',
        element: <SubjectsPage />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/profile',
        element: <ProfilePage />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/settings',
        element: <SettingsPage />,
        errorElement: <ErrorPage statusCode={500} />,
      },
    ],
  },
  {
    element: <ProtectedRoute role="admin" />,
    errorElement: <ErrorPage statusCode={500} />,
    children: [
      {
        path: '/admin',
        element: <AdminDashboard />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/admin/students',
        element: <AdminStudents />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/admin/subjects',
        element: <AdminSubjects />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/admin/questions',
        element: <AdminQuestions />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/admin/exams',
        element: <AdminExams />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/admin/logs',
        element: <AdminLogs />,
        errorElement: <ErrorPage statusCode={500} />,
      },
      {
        path: '/admin/security',
        element: <AdminSecurity />,
        errorElement: <ErrorPage statusCode={500} />,
      },
    ],
  },
  // Catch-all 404 route (must be last)
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export const AppRouter = () => {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
};
