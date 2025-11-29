import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth(); 

  return (
    <header className="sticky top-0 left-0 w-full z-50 bg-black/30 backdrop-blur-sm border-b border-white/10">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-20">
        <Link to="/" className="text-4xl font-bold text-white">
          VeriTask
        </Link>
        <div className="flex items-center gap-6">
          {isAuthenticated ? (
            <>
              {user?.userType === 'freelancer' && (
                <Link to="/applications" className="text-gray-600 font-medium hover:text-blue-600">
                  My Work
                </Link>
              )}
              {user?.userType === 'employer' && (
                <Link to="/employer" className="text-gray-600 font-medium hover:text-blue-600">
                  Dashboard
                </Link>
              )}
              <div className="flex items-center gap-2">
                <span className="text-gray-700">Welcome, {user?.fullName}</span>
                <button onClick={logout} className="btn-secondary py-2 px-4 text-sm">Logout</button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-gray-600 hover:text-primary-600">Sign In</Link>
              <Link to="/signup" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">Sign Up</Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;