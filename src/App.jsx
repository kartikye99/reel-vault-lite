import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreLayout, AdminLayout, AdminGuard } from './components/Layouts.jsx';
import { LoadingSpinner } from './components/UI.jsx';
import HomePage from './pages/HomePage.jsx';

const AllBundlesPage = lazy(() => import('./pages/AllBundlesPage.jsx'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'));
const PaymentSuccessPage = lazy(() => import('./pages/PaymentSuccessPage.jsx'));
const PaymentFailedPage = lazy(() => import('./pages/PaymentFailedPage.jsx'));
const MyOrdersPage = lazy(() => import('./pages/MyOrdersPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const InfoPages = lazy(() => import('./pages/InfoPages.jsx'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage.jsx'));
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage.jsx'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage.jsx'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage.jsx'));
const AdminCouponsPage = lazy(() => import('./pages/admin/AdminCouponsPage.jsx'));
const AdminInquiriesPage = lazy(() => import('./pages/admin/AdminInquiriesPage.jsx'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage.jsx'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Suspense fallback={<LoadingSpinner fullScreen />}>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/bundles" element={<AllBundlesPage />} />
            <Route path="/bundle/:slug" element={<ProductDetailPage />} />
            <Route path="/checkout/:slug" element={<CheckoutPage />} />
            <Route path="/order/success/:orderId" element={<PaymentSuccessPage />} />
            <Route path="/order/failed" element={<PaymentFailedPage />} />
            <Route path="/my-orders" element={<MyOrdersPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<InfoPages type="faq" />} />
            <Route path="/privacy-policy" element={<InfoPages type="privacy" />} />
            <Route path="/terms" element={<InfoPages type="terms" />} />
            <Route path="/refund-policy" element={<InfoPages type="refund" />} />
            <Route path="/shipping-policy" element={<InfoPages type="shipping" />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="inquiries" element={<AdminInquiriesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
