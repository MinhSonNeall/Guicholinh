import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/layout/AdminLayout';
import HomePage from './pages/HomePage';
import ProductListPage from './pages/ProductListPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import MyPurchasesPage from './pages/MyPurchasesPage';
import ChatPage from './pages/ChatPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import CompleteProfilePage from './pages/CompleteProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminProductAddPage from './pages/AdminProductAddPage';
import AdminProductEditPage from './pages/AdminProductEditPage';
import AdminQRPage from './pages/AdminQRPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminMessagesPage from './pages/AdminMessagesPage';
import AdminCategoriesPage from './pages/AdminCategoriesPage';
import AdminCategoryAddPage from './pages/AdminCategoryAddPage';
import AdminBlogPostsPage from './pages/AdminBlogPostsPage';
import AdminBlogPostAddPage from './pages/AdminBlogPostAddPage';
import AdminBlogPostEditPage from './pages/AdminBlogPostEditPage';
import BlogListPage from './pages/BlogListPage';
import BlogDetailPage from './pages/BlogDetailPage';
import ScrollToTop from './components/common/ScrollToTop';
import { NotificationProvider } from './context/NotificationContext';
import { ToastContainer } from './components/common/Toast';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentPage from './pages/PaymentPage';
import WishlistPage from './pages/WishlistPage';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { getGoogleClientId, isGoogleClientIdConfigured } from './config/googleAuth';
import './App.css';

const App: React.FC = () => {
  const googleClientId = getGoogleClientId();
  const googleLoginEnabled = isGoogleClientIdConfigured();

  const appContent = (
    <AuthProvider>
      <WishlistProvider>
        <NotificationProvider>
          <Router>
            <ScrollToTop />
            <ToastContainer />
            <Routes>
              {/* Customer Routes with MainLayout */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/danh-muc/:categoryId" element={<ProductListPage />} />
                <Route path="/san-pham" element={<ProductListPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/order/:orderId" element={<OrderDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/complete-profile" element={
                  <ProtectedRoute>
                    <CompleteProfilePage />
                  </ProtectedRoute>
                } />
                <Route path="/cart" element={<CartPage />} />

                {/* Protected Routes - Require Login */}
                <Route path="/checkout" element={
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                } />
                <Route path="/payment/:orderId" element={
                  <ProtectedRoute>
                    <PaymentPage />
                  </ProtectedRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } />
                <Route path="/my-purchases" element={
                  <ProtectedRoute>
                    <MyPurchasesPage />
                  </ProtectedRoute>
                } />
                <Route path="/messages" element={
                  <ProtectedRoute>
                    <ChatPage />
                  </ProtectedRoute>
                } />

                {/* Basic info routes */}
                <Route path="/gioi-thieu" element={<div className="container"><h1>Giới thiệu</h1><p>N?i dung dang c?p nh?t.</p></div>} />
                <Route path="/huong-dan" element={<div className="container"><h1>Hướng dẫn mua hàng</h1><p>N?i dung dang c?p nh?t.</p></div>} />
                <Route path="/blog" element={<BlogListPage />} />
                <Route path="/blog/:slug" element={<BlogDetailPage />} />
                <Route path="/lien-he" element={<div className="container"><h1>Liên hệ</h1><p>N?i dung dang c?p nh?t.</p></div>} />
                <Route path="/wishlist" element={<WishlistPage />} />
              </Route>

              {/* Admin Routes with AdminLayout */}
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/qr" element={<AdminQRPage />} />
                <Route path="/admin/products" element={<AdminProductsPage />} />
                <Route path="/admin/orders" element={<AdminOrdersPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/messages" element={<AdminMessagesPage />} />
                <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                <Route path="/admin/category/new" element={<AdminCategoryAddPage />} />
                <Route path="/admin/product/new" element={<AdminProductAddPage />} />
                <Route path="/admin/product/:id" element={<AdminProductEditPage />} />
                <Route path="/admin/blog" element={<AdminBlogPostsPage />} />
                <Route path="/admin/blog/new" element={<AdminBlogPostAddPage />} />
                <Route path="/admin/blog/:id" element={<AdminBlogPostEditPage />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<div className="container"><h1>404 - Không tìm thấy trang</h1></div>} />
            </Routes>
          </Router>
        </NotificationProvider>
      </WishlistProvider>
    </AuthProvider>
  );

  return (
    <CartProvider>
      <HelmetProvider>
        {googleLoginEnabled ? (
          <GoogleOAuthProvider clientId={googleClientId}>
            {appContent}
          </GoogleOAuthProvider>
        ) : (
          appContent
        )}
      </HelmetProvider>
    </CartProvider>
  );
};

export default App;


