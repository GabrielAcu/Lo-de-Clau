
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import POSPage from './pages/POSPage'
import CategoryPage from './pages/CategoryPage'
import OrderTrackingPage from './pages/OrderTrackingPage'
import ProtectedRoute from './components/ProtectedRoute'
import Cart from './components/Cart'
import AppLayout from './layouts/AppLayout'

function App() {
  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/category/:id" element={<CategoryPage />} />
          <Route path="/pedido/:id" element={<OrderTrackingPage />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/pos" element={<ProtectedRoute adminOnly={true}><POSPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Cart />
    </>
  )
}

export default App
