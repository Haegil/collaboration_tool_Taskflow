import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuthLayout } from './features/auth/AuthLayout';
import { LoginPage } from './features/auth/LoginPage';
import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { SignupPage } from './features/auth/SignupPage';
import { AppErrorPage } from './features/common/AppErrorPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { ActivitiesPage } from './features/dashboard/pages/ActivitiesPage';
import { BoardPage } from './features/dashboard/pages/BoardPage';
import { DocumentsPage } from './features/dashboard/pages/DocumentsPage';
import { VersionControlPage } from './features/dashboard/pages/VersionControlPage';
import { MessagesPage } from './features/dashboard/pages/MessagesPage';
import { SettingsPage } from './features/dashboard/pages/SettingsPage';
import { AccountSettingsLayout } from './features/settings/AccountSettingsLayout';
import { DataSettingsPage } from './features/settings/DataSettingsPage';
import { GeneralSettingsPage } from './features/settings/GeneralSettingsPage';
import { NotificationSettingsPage } from './features/settings/NotificationSettingsPage';
import { ProfileSettingsPage } from './features/settings/ProfileSettingsPage';
import { SecuritySettingsPage } from './features/settings/SecuritySettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    errorElement: <AppErrorPage />,
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/board" replace /> },
      { path: 'board', element: <BoardPage /> },
      { path: 'documents', element: <DocumentsPage /> },
      { path: 'messages', element: <MessagesPage /> },
      { path: 'version-control', element: <VersionControlPage /> },
      { path: 'activities', element: <ActivitiesPage /> },
      { path: 'links', element: <Navigate to="/version-control" replace /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  {
    path: '/account-settings',
    errorElement: <AppErrorPage />,
    element: (
      <ProtectedRoute>
        <AccountSettingsLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/account-settings/general" replace /> },
      { path: 'general', element: <GeneralSettingsPage /> },
      { path: 'profile', element: <ProfileSettingsPage /> },
      { path: 'security', element: <SecuritySettingsPage /> },
      { path: 'notifications', element: <NotificationSettingsPage /> },
      { path: 'data', element: <DataSettingsPage /> },
    ],
  },
  {
    path: '/auth',
    errorElement: <AppErrorPage />,
    element: <AuthLayout />,
    children: [
      { index: true, element: <Navigate to="/auth/login" replace /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'signup', element: <SignupPage /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
