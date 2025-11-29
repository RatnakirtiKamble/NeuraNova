// frontend/src/components/ProtectedRoute.tsx

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // This import is correct

interface ProtectedRouteProps {
  children: React.ReactElement;
  userType: 'freelancer' | 'employer';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, userType }) => {
  // This is where the error was happening (Line 12)
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // If not logged in, redirect them to the login page
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.userType !== userType) {
    // If logged in but with the wrong role, redirect to their own dashboard
    const redirectTo = user?.userType === 'employer' ? '/employer' : '/freelancer';
    return <Navigate to={redirectTo} replace />;
  }

  // If logged in and has the correct role, show the component
  return children;
};

export default ProtectedRoute;