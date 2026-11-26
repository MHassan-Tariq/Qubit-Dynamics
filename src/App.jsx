import React from 'react'
import './App.css'
import Home from './Pages/Home.jsx'
import LoginPage from './Components/LoginPage.jsx'
import LoginRegisterPage from './Components/LoginRegisterPage.jsx'
import ForgotPassword from './Components/ForgotPassword.jsx'
import OTPVerification from './Components/OTPVerification.jsx'
import ResetPassword from './Components/ResetPassword.jsx'
import Meeting from './Pages/Meeting.jsx'
import CoursesLiterature from './Pages/CoursesLiterature.jsx'
import CourseLanding from './Pages/CourseLanding.jsx'
import CourseCalendar from './Pages/CourseCalendar.jsx'
import Checkout from './Pages/Checkout.jsx'
import AdminDashboard from './Pages/AdminDashboard.jsx'
import AdminCourses from './Pages/AdminCourses.jsx'
import AdminBlog from './Pages/AdminBlog.jsx'
import AdminBanners from './Pages/AdminBanners.jsx'
import AdminUsers from './Pages/AdminUsers.jsx'
import ProductDetails from './Pages/ProductDetails.jsx'
import Cart from './Pages/Cart.jsx'
import { Route, Routes, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import { getWhatsAppNumber } from './utils/whatsapp.js'
import { MessageCircle } from 'lucide-react'

const App = () => {
  const { user, loading } = useAuth()

  const RequireAdmin = ({ children }) => {
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white text-gray-500 text-sm">
          Loading...
        </div>
      )
    }

    if (!user || (user.role !== 'admin' && user.role !== 'superadmin')) {
      return <Navigate to="/login" replace />
    }

    return children
  }

  const RequireSuperAdmin = ({ children }) => {
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white text-gray-500 text-sm">
          Loading...
        </div>
      )
    }

    if (!user || user.role !== 'superadmin') {
      return <Navigate to="/admin" replace />
    }

    return children
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 relative">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/course/:id" element={<ProductDetails />} />
        <Route path="/courses/literature" element={<CoursesLiterature />} />
        <Route path="/course/:id/calendar" element={<CourseCalendar />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<LoginRegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<OTPVerification />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/meeting" element={<Meeting />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminDashboard />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/courses"
          element={
            <RequireAdmin>
              <AdminCourses />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/blogs"
          element={
            <RequireAdmin>
              <AdminBlog />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/banners"
          element={
            <RequireAdmin>
              <AdminBanners />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireSuperAdmin>
              <AdminUsers />
            </RequireSuperAdmin>
          }
        />
      </Routes>

      {/* Floating WhatsApp Quick Support Button */}
      <a
        href={`https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent("Hi Khayal's Collection! I have an inquiry regarding your luxury apparel collection.")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 p-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-2xl transition-all duration-300 hover:scale-110 flex items-center justify-center group"
        title="Chat on WhatsApp"
      >
        <MessageCircle className="h-6 w-6 fill-white text-emerald-500" />
      </a>
    </div>
  )
}

export default App
