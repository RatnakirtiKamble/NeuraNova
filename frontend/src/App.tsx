/**
 * SmartPayments Frontend Application
 * 
 * A React-based frontend for a blockchain-powered freelancing platform.
 * Provides user interfaces for both freelancers and employers to manage
 * jobs, applications, and milestone-based payments.
 * 
 * Key Features:
 * - User authentication and role-based access control
 * - Job posting and application management
 * - Real-time project tracking and milestone monitoring
 * - Blockchain wallet integration for secure payments
 * - Responsive design with modern UI components
 * 
 * Architecture:
 * - React with TypeScript for type safety
 * - React Router for navigation
 * - Context API for state management
 * - Tailwind CSS for styling
 * - Framer Motion for animations
 */

import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { JobProvider } from './contexts/JobContext';
import { UserProvider } from './contexts/UserContext';
import { ApplicationProvider } from './contexts/ApplicationContext';
import ProtectedRoute from './components/ProtectedRoute';

// Import all your pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import FreelancerDashboard from './pages/FreelancerDashboard';
import JobDetails from './pages/JobDetails';
import JobApplicantsPage from './pages/JobApplicantsPage';
import ApplicationForm from './pages/ApplicationForm';
import EmployerDashboard from './pages/EmployerDashboard';
import PostJob from './pages/PostJob';
import EmployerJobsPage from './pages/EmployerJobsPage';
import ApplicationDashboard from './pages/ApplicationDashboard';
import EmployerApplicationsListPage from './pages/EmployerApplicationsListPage';
import EmployerApplicationDetailsPage from './pages/EmployerApplicationDetailsPage';
import FreelancerProjectsPage from './pages/FreelancerProjectsPage';
import ProjectTracker from './pages/ProjectTracker';
import ProjectRoadmap from './pages/ProjectRoadMap';

function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <JobProvider>
          <ApplicationProvider>
            <div className="min-h-screen bg-gray-50">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                
                {/* Freelancer Routes */}
                <Route path="/freelancer" element={<ProtectedRoute userType="freelancer"><FreelancerDashboard /></ProtectedRoute>} />
                <Route path="/job/:id" element={<ProtectedRoute userType="freelancer"><JobDetails /></ProtectedRoute>} />
                <Route path="/job/:id/apply" element={<ProtectedRoute userType="freelancer"><ApplicationForm /></ProtectedRoute>} />
                <Route path="/applications" element={<ProtectedRoute userType="freelancer"><ApplicationDashboard /></ProtectedRoute>} />
                <Route path="/my-projects" element={<ProtectedRoute userType="freelancer"><FreelancerProjectsPage /></ProtectedRoute>} />
                {/* Employer Routes */}
                <Route path="/employer" element={<ProtectedRoute userType="employer"><EmployerDashboard /></ProtectedRoute>} />
                <Route path="/post-job" element={<ProtectedRoute userType="employer"><PostJob /></ProtectedRoute>} />
                <Route path="/employer/jobs" element={<ProtectedRoute userType="employer"><EmployerJobsPage /></ProtectedRoute>} />
                <Route path="/employer/applications" element={<ProtectedRoute userType="employer"><EmployerApplicationsListPage /></ProtectedRoute>} />
                <Route path="/employer/application/:id" element={<ProtectedRoute userType="employer"><EmployerApplicationDetailsPage /></ProtectedRoute>} />
                <Route path="/employer/jobs/:jobId/applicants" element={<ProtectedRoute userType="employer"><JobApplicantsPage /></ProtectedRoute>} />
                <Route path="/project-tracker" element={<ProtectedRoute userType='freelancer'><ProjectTracker /></ProtectedRoute>} />
                <Route path="/test" element={<ProjectRoadmap />} />
              </Routes>
            </div>
          </ApplicationProvider>
        </JobProvider>
      </UserProvider>
    </AuthProvider>
  );
}

export default App;