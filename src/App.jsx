
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import POSPage from './pages/POSPage'
import CategoryPage from './pages/CategoryPage'
import SeederPage from './pages/SeederPage'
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
          <Route path="/seed-db" element={<SeederPage />} />
          {/* Add other public routes here later */}
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/pos" element={<ProtectedRoute adminOnly={true}><POSPage /></ProtectedRoute>} />
        <Route path="/admin" element={<Navigate to="/pos" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Cart />
    </>
  )
}

export default App
