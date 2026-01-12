
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
// import AdminDashboard from './pages/AdminDashboard' // Will create later
// import ProtectedRoute from './components/ProtectedRoute' // Will create later

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      {/* <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} /> */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
