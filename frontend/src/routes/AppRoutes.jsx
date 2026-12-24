import { Route, Routes } from 'react-router-dom'
import HomePage from '../pages/HomePage.jsx'
import ErrorPage from '../pages/ErrorPage.jsx'
import ProductDetailPage from '../features/products/pages/ProductDetailPage.jsx'
import ProductsPage from '../features/products/pages/ProductsPage.jsx'
import MyProductsPage from '../features/products/pages/MyProductsPage.jsx'
import CategoriesPage from '../features/products/pages/CategoriesPage.jsx'
import SignInPage from '../features/auth/pages/SignInPage.jsx'
import SignUpPage from '../features/auth/pages/SignUpPage.jsx'
import ProfilePage from '../features/users/pages/ProfilePage.jsx'
import UsersPage from '../features/admin/pages/UsersPage.jsx'
import CartPage from '../features/cart/pages/CartPage.jsx'
import CheckoutPage from '../features/orders/pages/CheckoutPage.jsx'
import OrdersPage from '../features/orders/pages/OrdersPage.jsx'
import OrderDetailPage from '../features/orders/pages/OrderDetailPage.jsx'
import SalesPage from '../features/orders/pages/SalesPage.jsx'
import AdminOrdersPage from '../features/admin/pages/AdminOrdersPage.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:productId" element={<ProductDetailPage />} />
      <Route path="/categories" element={<CategoriesPage />} />
      <Route path="/signin" element={<SignInPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route element={<ProtectedRoute allowedRoles={['USER', 'ADMIN']} />}>
        <Route path="/products/mine" element={<MyProductsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:orderId" element={<OrderDetailPage />} />
        <Route path="/sales" element={<SalesPage />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin/users" element={<UsersPage />} />
        <Route path="/admin/orders" element={<AdminOrdersPage />} />
      </Route>
      <Route path="*" element={<ErrorPage />} />
    </Routes>
  )
}
