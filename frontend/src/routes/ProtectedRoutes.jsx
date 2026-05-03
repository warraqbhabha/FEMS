import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

/**
 * ProtectedRoutes
 * Ensures that a user is authenticated and has the correct role
 * before rendering the child routes (Outlet).
 * 
 * @param {Array} allowedRoles - e.g. ['Owner', 'Manager']
 */
const ProtectedRoutes = ({ allowedRoles }) => {
  const { user } = useContext(AuthContext);

  // If not logged in, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If logged in but doesn't have the right role, redirect to unauthorized or their own dashboard
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect based on role (simple fallback)
    if (user.role === 'Owner') return <Navigate to="/owner-dashboard" replace />;
    if (user.role === 'Manager') return <Navigate to="/manager-dashboard" replace />;
    if (user.role === 'Employee') return <Navigate to="/employee-dashboard" replace />;
    
    return <Navigate to="/login" replace />;
  }

  // User is authorized, render child routes
  return <Outlet />;
};

export default ProtectedRoutes;
