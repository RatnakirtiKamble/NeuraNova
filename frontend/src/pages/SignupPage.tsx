import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { type User } from '../types';
import { Eye, EyeOff, Upload, Users, Briefcase } from 'lucide-react';
import Header from '../components/Header';
import api from '../lib/api';

// Interfaces for the form's internal state
interface FreelancerFormData {
  fullName: string;
  age: string;
  bio: string;
  skills: string;
  email: string;
  password: string;
  confirmPassword: string;
  resume: File | null;
}

interface EmployerFormData {
  contactPerson: string;
  email: string;
  password: string;
  confirmPassword: string;
  website: string;
}

const SignupPage: React.FC = () => {
  const [activeForm, setActiveForm] = useState<'freelancer' | 'employer'>('freelancer');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [freelancerData, setFreelancerData] = useState<FreelancerFormData>({
    fullName: '', age: '', bio: '', skills: '', email: '', password: '', confirmPassword: '', resume: null
  });
  
  const [employerData, setEmployerData] = useState<EmployerFormData>({
    contactPerson: '', email: '', password: '', confirmPassword: '', website: ''
  });
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleFreelancerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (freelancerData.password !== freelancerData.confirmPassword) {
      alert('Passwords do not match');
      setLoading(false);
      return;
    }

    // Build payload matching backend UserCreate schema
    const payload = {
      username: freelancerData.fullName,
      email: freelancerData.email,
      role: 'worker', // backend uses 'worker' for freelancers
      age: freelancerData.age ? parseInt(freelancerData.age) : null,
      bio: freelancerData.bio,
      skills: freelancerData.skills ? freelancerData.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
      password: freelancerData.password
    };

    try {
      await api.post('/auth/register', payload);
      
      // After successful register, auto-login via /auth/login to receive token
      const loginParams = new URLSearchParams();
      loginParams.append('username', payload.email);
      loginParams.append('password', payload.password);

      const loginRes = await api.post('/auth/login', loginParams);
      const token = loginRes.data?.access_token;
      if (!token) throw new Error('No access token returned from login');

      // Save token and set default auth header for subsequent requests
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Fetch the canonical user from backend
      const who = await api.get('/auth/whoami');
      const backendUser = who.data;

      const createdUser: User = {
        id: String(backendUser.id),
        fullName: backendUser.username,
        age: backendUser.age ?? 0,
        bio: backendUser.bio || '',
        skills: backendUser.skills || [],
        email: backendUser.email,
        userType: backendUser.role === 'worker' ? 'freelancer' : 'employer'
      };

      // update auth state with created user and navigate
      login(createdUser);
      navigate('/freelancer');
    } catch (err: any) {
      // Show backend validation errors or generic message
      const msg = err?.response?.data || err?.message || 'Registration failed';
      alert(JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  const handleEmployerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (employerData.password !== employerData.confirmPassword) {
      alert('Passwords do not match');
      setLoading(false);
      return;
    }

    const payload = {
      username: employerData.contactPerson,
      email: employerData.email,
      role: 'employer',
      age: null,
      bio: '', 
      skills: null,
      password: employerData.password
    };

    try {
      const res = await api.post('/auth/register', payload);
      const backendUser = res.data;

      const createdUser: User = {
        id: String(backendUser.id),
        fullName: backendUser.username,
        age: parseInt(backendUser.age) || 0,
        bio: backendUser.bio || '',
        skills: backendUser.skills ? backendUser.skills.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        email: backendUser.email,
        userType: backendUser.role === 'worker' ? 'freelancer' : 'employer'
      };

      login(createdUser);
      navigate('/employer');
    } catch (err: any) {
      const msg = err?.response?.data || err?.message || 'Registration failed';
      alert(JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  const handleFreelancerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFreelancerData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEmployerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setEmployerData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFreelancerData(prev => ({ ...prev, resume: file }));
  };

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900">Create your account</h2>
          <p className="mt-2 text-sm text-gray-600">
            Or{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              sign in to your existing account
            </Link>
          </p>
        </div>
        <div className="flex justify-center mb-8">
          <div className="bg-gray-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveForm('freelancer')}
              className={`px-6 py-3 rounded-md font-medium transition-colors ${
                activeForm === 'freelancer' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="inline h-5 w-5 mr-2" />
              Freelancer
            </button>
            <button
              type="button"
              onClick={() => setActiveForm('employer')}
              className={`px-6 py-3 rounded-md font-medium transition-colors ${
                activeForm === 'employer' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Briefcase className="inline h-5 w-5 mr-2" />
              Employer
            </button>
          </div>
        </div>
        <div className="max-w-4xl mx-auto">
          {activeForm === 'freelancer' ? (
            <FreelancerForm 
              data={freelancerData}
              onChange={handleFreelancerChange}
              onFileChange={handleFileChange}
              onSubmit={handleFreelancerSubmit}
              loading={loading}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              showConfirmPassword={showConfirmPassword}
              setShowConfirmPassword={setShowConfirmPassword}
            />
          ) : (
            <EmployerForm 
              data={employerData}
              onChange={handleEmployerChange}
              onSubmit={handleEmployerSubmit}
              loading={loading}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              showConfirmPassword={showConfirmPassword}
              setShowConfirmPassword={setShowConfirmPassword}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// Freelancer Form Component
const FreelancerForm: React.FC<{
  data: FreelancerFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (show: boolean) => void;
}> = ({ data, onChange, onFileChange, onSubmit, loading, showPassword, setShowPassword, showConfirmPassword, setShowConfirmPassword }) => {
  return (
    <form onSubmit={onSubmit} className="card space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Freelancer Registration</h3>
        <p className="text-gray-600">Create your freelancer profile to start finding projects</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
            Full Name *
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            value={data.fullName}
            onChange={onChange}
            className="input-field"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-2">
            Age *
          </label>
          <input
            id="age"
            name="age"
            type="number"
            min="18"
            max="100"
            required
            value={data.age}
            onChange={onChange}
            className="input-field"
            placeholder="Enter your age"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={data.email}
            onChange={onChange}
            className="input-field"
            placeholder="Enter your email"
          />
        </div>


        <div className="md:col-span-2">
          <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
            Bio *
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            required
            value={data.bio}
            onChange={onChange}
            className="input-field"
            placeholder="Tell us about yourself, your experience, and what you do"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-2">
            Skills (comma-separated) *
          </label>
          <input
            id="skills"
            name="skills"
            type="text"
            required
            value={data.skills}
            onChange={onChange}
            className="input-field"
            placeholder="React, TypeScript, Node.js, Python, Design, etc."
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Password *
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={data.password}
              onChange={onChange}
              className="input-field pr-10"
              placeholder="Enter your password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
            Confirm Password *
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={data.confirmPassword}
              onChange={onChange}
              className="input-field pr-10"
              placeholder="Confirm your password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="resume" className="block text-sm font-medium text-gray-700 mb-2">
            Resume/CV *
          </label>
          <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-gray-400 transition-colors">
            <div className="space-y-1 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="flex text-sm text-gray-600">
                <label
                  htmlFor="resume"
                  className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500"
                >
                  <span>Upload a file</span>
                  <input
                    id="resume"
                    name="resume"
                    type="file"
                    className="sr-only"
                    accept=".pdf,.doc,.docx"
                    onChange={onFileChange}
                    required
                  />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">PDF, DOC, DOCX up to 10MB</p>
              {data.resume && (
                <p className="text-sm text-green-600">{data.resume.name}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {loading ? 'Creating account...' : 'Create Freelancer Account'}
      </button>
    </form>
  );
};

// Employer Form Component
const EmployerForm: React.FC<{
  data: EmployerFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (show: boolean) => void;
}> = ({ data, onChange, onSubmit, loading, showPassword, setShowPassword, showConfirmPassword, setShowConfirmPassword }) => {
  return (
    <form onSubmit={onSubmit} className="card space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Employer Registration</h3>
        <p className="text-gray-600">Create your account to start posting jobs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Organization Name Removed */}

        <div>
          <label htmlFor="contactPerson" className="block text-sm font-medium text-gray-700 mb-2">
            Contact Person *
          </label>
          <input
            id="contactPerson"
            name="contactPerson"
            type="text"
            required
            value={data.contactPerson}
            onChange={onChange}
            className="input-field"
            placeholder="Your full name"
          />
        </div>

        {/* Industry Removed */}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={data.email}
            onChange={onChange}
            className="input-field"
            placeholder="Enter your email"
          />
        </div>

        <div>
          <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-2">
            Website
          </label>
          <input
            id="website"
            name="website"
            type="url"
            value={data.website}
            onChange={onChange}
            className="input-field"
            placeholder="https://yourcompany.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Password *
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={data.password}
              onChange={onChange}
              className="input-field pr-10"
              placeholder="Enter your password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
            Confirm Password *
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={data.confirmPassword}
              onChange={onChange}
              className="input-field pr-10"
              placeholder="Confirm your password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {loading ? 'Creating account...' : 'Create Employer Account'}
      </button>
    </form>
  );
};

export default SignupPage;