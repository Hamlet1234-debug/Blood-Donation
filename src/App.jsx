import { Routes, Route, Navigate } from 'react-router-dom'
import Toast from './components/Toast'
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute'
import { ROUTES } from './routes'

import Home from './pages/Home'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Register from './pages/Register'
import DonorDashboard from './pages/DonorDashboard'
import MyProfile from './pages/MyProfile'
import Settings from './pages/Settings'
import SearchDonor from './pages/SearchDonor'
import AdminDashboard from './pages/AdminDashboard'
import DonorManagement from './pages/DonorManagement'
import AddDonor from './pages/AddDonor'
import BloodStock from './pages/BloodStock'
import AdminRequests from './pages/AdminRequests'
import BloodGroups from './pages/BloodGroups'
import Emergency from './pages/Emergency'
import About from './pages/About'

export default function App() {
  return (
    <>
      <Toast />
      <Routes>
        <Route path={ROUTES['home']} element={<Home />} />
        <Route path={ROUTES['login']} element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path={ROUTES['register']} element={<Register />} />
        <Route path={ROUTES['search']} element={<ProtectedRoute><SearchDonor /></ProtectedRoute>} />
        <Route path={ROUTES['donor-stock']} element={<ProtectedRoute><BloodGroups /></ProtectedRoute>} />
        <Route path={ROUTES['emergency']} element={<Emergency />} />
        <Route path={ROUTES['about']} element={<About />} />

        <Route path={ROUTES['donor-dash']} element={<ProtectedRoute><DonorDashboard /></ProtectedRoute>} />
        <Route path={ROUTES['my-profile']} element={<ProtectedRoute><MyProfile /></ProtectedRoute>} />
        <Route path={ROUTES['settings']} element={<ProtectedRoute><Settings /></ProtectedRoute>} />

        <Route path={ROUTES['admin-dash']} element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path={ROUTES['donor-mgmt']} element={<AdminRoute><DonorManagement /></AdminRoute>} />
        <Route path={ROUTES['add-donor']} element={<AdminRoute><AddDonor /></AdminRoute>} />
        <Route path={ROUTES['stock']} element={<AdminRoute><BloodStock /></AdminRoute>} />
        <Route path={ROUTES['admin-requests']} element={<AdminRoute><AdminRequests /></AdminRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
