import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { PublicLayout } from './components/layout/PublicLayout.jsx';
import { UserLayout } from './components/layout/UserLayout.jsx';
import { AdminLayout } from './components/layout/AdminLayout.jsx';
import { ProtectedRoute, AdminRoute } from './components/common/ProtectedRoute.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { DestinationsPage } from './pages/DestinationsPage.jsx';
import { ToursPage } from './pages/ToursPage.jsx';
import { EventDetailPage } from './pages/EventDetailPage.jsx';
import { ContactsPage } from './pages/ContactsPage.jsx';
import { SearchResultsPage } from './pages/SearchResultsPage.jsx';
import { PaymentPage } from './pages/PaymentPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { UserProfilePage } from './pages/user/UserProfilePage.jsx';
import { UserHistoryPage } from './pages/user/UserHistoryPage.jsx';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.jsx';
import { AdminRegisterPage } from './pages/admin/AdminRegisterPage.jsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.jsx';
import { AdminNewTourPage } from './pages/admin/AdminNewTourPage.jsx';
import { AdminNewLocalEventPage } from './pages/admin/AdminNewLocalEventPage.jsx';
import { AdminToursPage } from './pages/admin/AdminToursPage.jsx';
import { ROUTES, LEGACY_ROUTE_REDIRECTS } from './constants/routes.js';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public pages with Navbar + Footer */}
      <Route element={<PublicLayout />}>
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.DESTINATIONS} element={<DestinationsPage />} />
        <Route path={ROUTES.TOURS} element={<ToursPage />} />
        <Route path={ROUTES.EVENT_DETAIL} element={<EventDetailPage />} />
        <Route path={ROUTES.EVENT_DETAIL_WITH_ID} element={<EventDetailPage />} />
        <Route path={ROUTES.CONTACTS} element={<ContactsPage />} />
        <Route path={ROUTES.SEARCH} element={<SearchResultsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Payment standalone layout (preserves original look) */}
      <Route path={ROUTES.PAYMENT} element={<PaymentPage />} />

      {/* User dashboard (protected) */}
      <Route
        element={
          <ProtectedRoute>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.USER_PROFILE} element={<UserProfilePage />} />
        <Route path={ROUTES.USER_HISTORY} element={<UserHistoryPage />} />
      </Route>

      {/* Admin authentication */}
      <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLoginPage />} />
      <Route path={ROUTES.ADMIN_REGISTER} element={<AdminRegisterPage />} />

      {/* Admin dashboard (protected + admin email check) */}
      <Route
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
        <Route path={ROUTES.ADMIN_NEW_TOUR} element={<AdminNewTourPage />} />
        <Route path={ROUTES.ADMIN_NEW_EVENT} element={<AdminNewLocalEventPage />} />
        <Route path={ROUTES.ADMIN_TOURS} element={<AdminToursPage />} />
      </Route>

      {/* Legacy .html route redirects */}
      {LEGACY_ROUTE_REDIRECTS.map(({ from, to }) => (
        <Route key={from} path={from} element={<Navigate to={to} replace />} />
      ))}
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
