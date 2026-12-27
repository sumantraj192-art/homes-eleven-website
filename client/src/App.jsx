import { AnimatePresence, MotionConfig } from 'framer-motion';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { CustomCursor } from './components/CustomCursor.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.jsx';
import { ScrollToHash } from './components/ScrollToHash.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { CategoryPage } from './pages/CategoryPage.jsx';
import { ProjectsPage } from './pages/ProjectsPage.jsx';
import { ProjectDetailPage } from './pages/ProjectDetailPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.jsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.jsx';
import { AdminPropertiesPage } from './pages/admin/AdminPropertiesPage.jsx';
import { AdminEnquiriesPage } from './pages/admin/AdminEnquiriesPage.jsx';

function LegacyProjectRedirect() {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get('project');
  if (slug) {
    return <Navigate to={`/projects/${slug}`} replace />;
  }
  return <Navigate to="/projects" replace />;
}

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isCompactFooter =
    location.pathname.startsWith('/projects') ||
    location.pathname.startsWith('/category');

  if (isAdminRoute) {
    return (
      <AuthProvider>
        <Routes location={location}>
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/properties"
            element={
              <ProtectedRoute>
                <AdminPropertiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/enquiries"
            element={
              <ProtectedRoute>
                <AdminEnquiriesPage />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <MotionConfig reducedMotion="user">
        <CustomCursor />
        <ScrollToHash />
        <Header />
        <main>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<Navigate to="/#about" replace />} />
              <Route
                path="/properties"
                element={<Navigate to="/#properties" replace />}
              />
              <Route
                path="/locations"
                element={<Navigate to="/#locations" replace />}
              />
              <Route
                path="/services"
                element={<Navigate to="/#services" replace />}
              />
              <Route
                path="/contact"
                element={<Navigate to="/#contact" replace />}
              />
              <Route path="/category/:categorySlug" element={<CategoryPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/index.html" element={<Navigate to="/" replace />} />
              <Route
                path="/projects.html"
                element={<Navigate to="/projects" replace />}
              />
              <Route path="/project.html" element={<LegacyProjectRedirect />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AnimatePresence>
        </main>
        <Footer compact={isCompactFooter} />
        <FloatingWhatsApp />
      </MotionConfig>
    </AuthProvider>
  );
}
