import React, { Suspense, lazy, useLayoutEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { inPreview } from './demo/session';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import { VidyutHome } from './pages/vidyut/VidyutHome';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';

const lazyNamed = <T extends Record<string, any>>(
  loader: () => Promise<T>,
  key: keyof T
) =>
  lazy(async () => {
    const mod = await loader();
    return { default: mod[key] as React.ComponentType<any> };
  });

const CleanOverviewPage = lazyNamed(() => import('./pages/CleanOverviewPage'), 'CleanOverviewPage');
const DesignTokensPage = lazyNamed(() => import('./pages/DesignTokensPage'), 'DesignTokensPage');
const LoginPage = lazyNamed(() => import('./pages/LoginPage'), 'LoginPage');
const ForgotPasswordPage = lazyNamed(() => import('./pages/ForgotPasswordPage'), 'ForgotPasswordPage');
const ResetPasswordPage = lazyNamed(() => import('./pages/ResetPasswordPage'), 'ResetPasswordPage');

const AgentDashboardPage = lazyNamed(() => import('./pages/agent/AgentDashboardPage'), 'AgentDashboardPage');

const AdminDashboardPage = lazyNamed(() => import('./pages/admin/AdminDashboardPage'), 'AdminDashboardPage');
const FeeDashboardPage = lazyNamed(() => import('./pages/admin/FeeDashboardPage'), 'FeeDashboardPage');
const StudentsListPage = lazyNamed(() => import('./pages/admin/StudentsListPage'), 'StudentsListPage');
const NewStudentPage = lazyNamed(() => import('./pages/admin/NewStudentPage'), 'NewStudentPage');
const StudentProfilePage = lazyNamed(() => import('./pages/admin/StudentProfilePage'), 'StudentProfilePage');
const EditStudentPage = lazyNamed(() => import('./pages/admin/EditStudentPage'), 'EditStudentPage');
const AttendancePage = lazyNamed(() => import('./pages/admin/AttendancePage'), 'AttendancePage');
const FeeStructurePage = lazyNamed(() => import('./pages/admin/FeeStructurePage'), 'FeeStructurePage');
const PaymentsPage = lazyNamed(() => import('./pages/admin/PaymentsPage'), 'PaymentsPage');
const SmsCampaignPage = lazyNamed(() => import('./pages/admin/SmsCampaignPage'), 'SmsCampaignPage');
const StaffManagementPage = lazyNamed(() => import('./pages/admin/StaffManagementPage'), 'StaffManagementPage');
const NewStaffPage = lazyNamed(() => import('./pages/admin/NewStaffPage'), 'NewStaffPage');
const SettingsPage = lazyNamed(() => import('./pages/admin/SettingsPage'), 'SettingsPage');

const StaffDashboardPage = lazyNamed(() => import('./pages/staff/StaffDashboardPage'), 'StaffDashboardPage');
const StaffStudentsPage = lazyNamed(() => import('./pages/staff/StaffStudentsPage'), 'StaffStudentsPage');
const StaffAttendancePage = lazyNamed(() => import('./pages/staff/StaffAttendancePage'), 'StaffAttendancePage');
const StaffProfilePage = lazyNamed(() => import('./pages/staff/StaffProfilePage'), 'StaffProfilePage');

function getSurfaceForPath(pathname: string): 'clean' | 'cinematic' | 'portal' {
  if (pathname === '/overview') return 'clean';
  if (pathname === '/' || pathname === '/book-demo' || pathname === '/demo' || pathname === '/design-tokens') return 'cinematic';
  return 'portal';
}

const RouteSurfaceSync: React.FC = () => {
  const { pathname } = useLocation();
  const surface = getSurfaceForPath(pathname);

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-surface', surface);
  }, [surface]);

  return null;
};

const RouteAwareFallback: React.FC = () => {
  const { pathname } = useLocation();
  const surface = getSurfaceForPath(pathname);
  if (surface === 'clean' || surface === 'cinematic') {
    return <div className="min-h-screen bg-[var(--mkt-bg)]" />;
  }
  return <div className="min-h-screen bg-[var(--portal-bg)]" />;
};

const PreviewShell = lazy(() => import('./demo/PreviewShell'));

const adminPages = (
  <>
    <Route index element={<Navigate to="/admin/dashboard" replace />} />
    <Route path="dashboard" element={<AdminDashboardPage />} />
    <Route path="analytics" element={<Navigate to="/admin/dashboard" replace />} />
    <Route path="fee-dashboard" element={<FeeDashboardPage />} />
    <Route path="students" element={<StudentsListPage />} />
    <Route path="students/new" element={<NewStudentPage />} />
    <Route path="students/:studentId" element={<StudentProfilePage />} />
    <Route path="students/:studentId/edit" element={<EditStudentPage />} />
    <Route path="attendance" element={<AttendancePage />} />
    <Route path="fees" element={<FeeStructurePage />} />
    <Route path="fees/structure" element={<FeeStructurePage />} />
    <Route path="payments" element={<PaymentsPage />} />
    <Route path="sms" element={<SmsCampaignPage />} />
    <Route path="staff" element={<StaffManagementPage />} />
    <Route path="staff/new" element={<NewStaffPage />} />
    <Route path="settings" element={<SettingsPage />} />
  </>
);

export function App() {
  if (inPreview) {
    return (
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <RouteSurfaceSync />
          <Suspense fallback={<RouteAwareFallback />}>
            <Routes>
              <Route path="/admin" element={<PreviewShell />}>{adminPages}</Route>
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Routes>
          </Suspense>
        </ThemeProvider>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <RouteSurfaceSync />
          <Suspense fallback={<RouteAwareFallback />}>
            <Routes>
        {/* Public Gateway & School Entrance Routes */}
        <Route path="/" element={<VidyutHome />} />
        <Route path="/overview" element={<CleanOverviewPage />} />
        <Route path="/book-demo" element={<Navigate to="/#book-demo" replace />} />
        <Route path="/design-tokens" element={<DesignTokensPage />} />
        <Route path="/demo" element={<Navigate to="/#book-demo" replace />} />
        <Route path="/login" element={<LoginPage />} />
        {['/portal', '/find-school', '/school', '/school/:schoolCode', '/admin/login', '/staff/login', '/agent/login'].map(path =>
          <Route key={path} path={path} element={<Navigate to="/login" replace />} />
        )}
        <Route path="/register-school" element={<Navigate to="/" replace />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* AGENT PORTAL ROUTES */}
        <Route path="/agent" element={<Navigate to="/agent/dashboard" replace />} />
        <Route path="/agent/dashboard" element={<AgentDashboardPage />} />

        {/* Protected Admin Routes (STRICTLY RESTRICTED TO ADMINISTRATORS) */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          {adminPages}
        </Route>

        {/* Protected Staff Routes (ACCESSIBLE TO BOTH STAFF AND TEACHER ROLES) */}
        <Route 
          path="/staff" 
          element={
            <ProtectedRoute allowedRoles={['staff', 'teacher']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/staff/dashboard" replace />} />
          <Route path="dashboard" element={<StaffDashboardPage />} />
          <Route 
            path="fee-dashboard" 
            element={
              <ProtectedRoute requiredPermission="fees.view">
                <FeeDashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="students" 
            element={
              <ProtectedRoute requiredPermission="students.view">
                <StaffStudentsPage />
              </ProtectedRoute>
            } 
          />
          <Route path="students/new" element={
            <ProtectedRoute requiredPermission="students.create">
              <NewStudentPage />
            </ProtectedRoute>
          } />
          <Route path="students/:studentId" element={<StudentProfilePage />} />
          <Route path="students/:studentId/edit" element={
            <ProtectedRoute requiredPermission="students.edit">
              <EditStudentPage />
            </ProtectedRoute>
          } />
          <Route 
            path="attendance" 
            element={
              <ProtectedRoute requiredPermission="attendance.mark">
                <StaffAttendancePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="fees" 
            element={
              <ProtectedRoute requiredPermission="fees.view">
                <FeeStructurePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="fees/structure" 
            element={
              <ProtectedRoute requiredPermission="fees.view">
                <FeeStructurePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="payments" 
            element={
              <ProtectedRoute requiredPermission="payments.record">
                <PaymentsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="sms" 
            element={
              <ProtectedRoute requiredPermission="sms.send">
                <SmsCampaignPage />
              </ProtectedRoute>
            } 
          />
          <Route path="profile" element={<StaffProfilePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
