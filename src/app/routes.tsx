import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RequireRole } from './guards/RoleGuards';
import { StudentLearningProvider } from '../features/student/context/StudentLearningContext';
import { StudentNotificationsProvider } from '../features/student/context/StudentNotificationsContext';
import { GuestLayout } from './layout/GuestLayout';
import { DashboardLayout } from './layout/DashboardLayout';

// Loading Component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
    <div className="text-center">
      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#E05A2A] mx-auto mb-4"></div>
      <p className="text-gray-600 dark:text-gray-400">Cargando...</p>
    </div>
  </div>
);

// ==========================================
// LAZY LOADING - Guest Pages
// ==========================================
const Home = lazy(() => import('../features/guest/pages/Home').then(m => ({ default: m.default })));
const Courses = lazy(() => import('../features/guest/pages/Courses'));
const CourseDetail = lazy(() => import('../features/guest/pages/CourseDetail'));
const Partnerships = lazy(() => import('../features/guest/pages/Partnerships'));

// ==========================================
// LAZY LOADING - Dashboard Pages
// ==========================================
const AdminDashboard = lazy(() => import('../features/admin/pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const InstructorDashboard = lazy(() => import('../features/instructor/pages/InstructorDashboard').then(m => ({ default: m.InstructorDashboard })));
const StudentDashboard = lazy(() => import('../features/student/pages/StudentDashboard').then(m => ({ default: m.StudentDashboard })));

// ==========================================
// LAZY LOADING - Admin Detail Pages
// ==========================================
const IngresosDetalladosPage = lazy(() => import('../features/admin/pages/IngresosDetalladosPage'));
const EstudiantesDetalladosPage = lazy(() => import('../features/admin/pages/EstudiantesDetalladosPage'));
const CertificacionesDetalladasPage = lazy(() => import('../features/admin/pages/CertificacionesDetalladasPage'));
const ProximasSesionesPage = lazy(() => import('../features/admin/pages/ProximasSesionesPage'));

// ==========================================
// LAZY LOADING - Compliance STPS Pages
// ==========================================
const DC3Form = lazy(() => import('../features/compliance/pages/DC3Form'));
const DC4Registry = lazy(() => import('../features/compliance/pages/DC4Registry'));
const NomMatrix = lazy(() => import('../features/compliance/pages/NomMatrix'));

// ==========================================
// LAZY LOADING - Existing Pages (Legacy Support)
// ==========================================
const AuthPage = lazy(() => import('../components/AuthPage'));
const ProfilePage = lazy(() => import('../components/ProfilePage'));
const DemoPage = lazy(() => import('../components/DemoPage'));
const AboutUsPage = lazy(() => import('../components/AboutUsPage'));
const ContactPage = lazy(() => import('../components/ContactPage'));
const BlogPage = lazy(() => import('../components/BlogPage'));
const BlogDetailPage = lazy(() => import('../components/BlogDetailPage'));
const TestimonialsPage = lazy(() => import('../components/TestimonialsPage'));
const CertificationsPage = lazy(() => import('../components/CertificationsPage'));
const B2BServicesPage = lazy(() => import('../components/B2BServicesPage'));
const CommunityPage = lazy(() => import('../components/Community/CommunityPageNew'));
const TestCommunityAPI = lazy(() => import('../components/Community/TestCommunityAPI').then(m => ({ default: m.TestCommunityAPI })));
const WhyChooseUsPage = lazy(() => import('../components/WhyChooseUsPage'));
const LegalPage = lazy(() => import('../components/LegalPage'));
const PaymentPage = lazy(() => import('../components/PaymentPage'));
const PaymentSuccessPage = lazy(() => import('../components/PaymentSuccessPage'));
const PaymentFailedPage = lazy(() => import('../components/PaymentFailedPage'));
const PostPaymentSurvey = lazy(() => import('../features/payments/pages/PostPaymentSurvey'));

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* ==========================================
            GUEST ROUTES (With GuestLayout - HAS FOOTER)
            ========================================== */}
        <Route element={<GuestLayout />}>
          {/* Home & Core Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/partnerships" element={<Partnerships />} />
          
          {/* About & Info Pages */}
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          
          {/* Resources */}
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogDetailPage />} />
          <Route path="/testimonials" element={<TestimonialsPage />} />
          <Route path="/certifications" element={<CertificationsPage />} />
          
          {/* Services */}
          <Route path="/b2b-services" element={<B2BServicesPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/test-community-api" element={<TestCommunityAPI />} />
          
          {/* Legal */}
          <Route path="/legal" element={<LegalPage />} />
          
          {/* Demo */}
          <Route path="/demo" element={<DemoPage />} />
        </Route>

        {/* ==========================================
            AUTH ROUTES (No Layout - Standalone)
            ========================================== */}
  <Route path="/auth/login" element={<AuthPage />} />

        {/* ==========================================
            PAYMENT ROUTES (No Layout - Standalone)
            ========================================== */}
  {/* Payment routes (English + Spanish aliases) */}
  <Route path="/payment/:courseId" element={<PaymentPage />} />
  <Route path="/payment/success" element={<PaymentSuccessPage />} />
  <Route path="/payment/failed" element={<PaymentFailedPage />} />
  <Route path="/pago/:courseId" element={<PaymentPage />} />
  <Route path="/pago/exito" element={<PaymentSuccessPage />} />
  <Route path="/pago/fallido" element={<PaymentFailedPage />} />
  <Route path="/pago/encuesta" element={<PostPaymentSurvey />} />

        {/* ==========================================
            PROTECTED ROUTES - DASHBOARDS
            (With DashboardLayout - NO FOOTER)
            ========================================== */}
        
        {/* Admin Dashboard */}
        <Route
          path="/admin/*"
          element={
            <RequireRole roles={['admin']}>
              <DashboardLayout />
            </RequireRole>
          }
        >
          <Route index element={<AdminDashboard />} />
          
          {/* Admin Detail Pages */}
          <Route path="ingresos-detallados" element={<IngresosDetalladosPage />} />
          <Route path="estudiantes-detallados" element={<EstudiantesDetalladosPage />} />
          <Route path="certificaciones-detalladas" element={<CertificacionesDetalladasPage />} />
          <Route path="proximas-sesiones" element={<ProximasSesionesPage />} />
          
          {/* Compliance STPS Routes */}
          <Route path="compliance/dc3" element={<DC3Form />} />
          <Route path="compliance/dc4" element={<DC4Registry />} />
          <Route path="compliance/nom-matrix" element={<NomMatrix />} />
        </Route>

        {/* Instructor Dashboard */}
        <Route
          path="/instructor/*"
          element={
            <RequireRole roles={['instructor', 'admin']}>
              <DashboardLayout />
            </RequireRole>
          }
        >
          <Route index element={<InstructorDashboard />} />
          
          {/* Compliance STPS Routes (Instructor access) */}
          <Route path="compliance/dc3" element={<DC3Form />} />
          <Route path="compliance/dc4" element={<DC4Registry />} />
          <Route path="compliance/nom-matrix" element={<NomMatrix />} />
        </Route>

        {/* Student Dashboard */}
        <Route
          path="/student/*"
          element={
            <RequireRole roles={['student', 'instructor', 'admin']}>
              <StudentLearningProvider>
                <StudentNotificationsProvider>
                  <DashboardLayout />
                </StudentNotificationsProvider>
              </StudentLearningProvider>
            </RequireRole>
          }
        >
          <Route index element={<StudentDashboard />} />
        </Route>

        {/* Profile (All Authenticated Users) */}
        <Route
          path="/profile"
          element={
            <RequireRole roles={['student', 'instructor', 'admin']}>
              <DashboardLayout />
            </RequireRole>
          }
        >
          <Route index element={<ProfilePage />} />
        </Route>

        {/* ==========================================
            FALLBACK ROUTES
            ========================================== */}
        {/* Redirect /dashboard to role-based dashboard */}
        <Route path="/dashboard" element={<Navigate to="/" replace />} />
        
        {/* 404 - Redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
