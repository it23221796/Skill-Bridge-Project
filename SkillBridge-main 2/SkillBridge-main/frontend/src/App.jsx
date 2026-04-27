import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './utils/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import StudentProfile from './pages/StudentProfile';
import HomePage from './pages/HomePage';
import './styles/App.css';

const getHomeRoute = (user) => (user?.role === 'admin' ? '/admin-dashboard' : '/dashboard');

const ProtectedRoute = ({ children, roles }) => {
  const { token, user } = useAuth();

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (roles && user?.role && !roles.includes(user.role)) {
    return <Navigate to={getHomeRoute(user)} />;
  }

  return children;
};

function AppRoutes() {
  const { token, user } = useAuth();
  const homeRoute = getHomeRoute(user);

  return (
    <Routes>
      <Route path="/" element={token ? <Navigate to={homeRoute} /> : <Navigate to="/home" />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/login" element={!token ? <Login /> : <Navigate to={homeRoute} />} />
      <Route path="/register" element={!token ? <Register /> : <Navigate to={homeRoute} />} />
      <Route
        path="/student-profile"
        element={
          <ProtectedRoute roles={['user']}>
            <StudentProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute roles={['user']}>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      <Route path="*" element={<Navigate to={token ? homeRoute : '/home'} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
