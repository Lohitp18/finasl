import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Shield, User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import axios from 'axios';

interface FormData {
  username: string;
  password: string;
}

const AdminLogin: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, isAuthenticated, user, token } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  // Debug: Log current auth state
  useEffect(() => {
    console.log('AdminLogin mounted. Current auth state:', { isAuthenticated, user, token });
    
    // If user is already authenticated and is admin, redirect to dashboard
    if (isAuthenticated && token && ['admin', 'super_admin', 'moderator'].includes(user?.role || '')) {
      console.log('User already authenticated, redirecting to dashboard...');
      navigate('/admin-dashboard');
    }
  }, [isAuthenticated, user, token, navigate]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      console.log('Attempting admin login...', data);
      const response = await axios.post('/api/admin/login', data);
      console.log('Login response:', response.data);

      login(response.data.token, {
        id: response.data.admin.id,
        role: response.data.admin.role,
        username: response.data.admin.username,
        email: response.data.admin.email
      });

      console.log('Login successful, navigating to admin dashboard...');
      navigate('/admin-dashboard');
      console.log('Navigation completed');
    } catch (error: any) {
      console.error('Login error:', error);
      alert(error.response?.data?.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      
      <div className="flex items-center justify-center min-h-screen py-16 px-4 sm:px-6 lg:px-8 -mt-16">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-gray-600 to-gray-800 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h2 className="form-title text-3xl">Admin Login</h2>
            <p className="form-subtitle">
              Access the admin dashboard
            </p>
          </div>

          <div className="form-container">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div className="form-field">
                <label className="form-label">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <input
                    {...register('username', {
                      required: 'Username is required',
                      minLength: {
                        value: 3,
                        message: 'Username must be at least 3 characters'
                      }
                    })}
                    type="text"
                    className="form-input pl-12"
                    placeholder="Enter administrator username"
                    aria-describedby="username-help"
                  />
                </div>
                <p id="username-help" className="help-text">Use your registered admin username</p>
                {errors.username && <p className="error-message">{errors.username.message}</p>}
              </div>

              <div className="form-field">
                <label className="form-label">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <input
                    {...register('password', { required: 'Password is required' })}
                    type={showPassword ? 'text' : 'password'}
                    className="form-input pl-12 pr-12"
                    placeholder="Enter administrator password"
                    aria-describedby="password-help"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-4 h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
                <p id="password-help" className="help-text">Enter your administrator account password</p>
                {errors.password && <p className="error-message">{errors.password.message}</p>}
              </div>

              <div className="text-center mt-12">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full max-w-md"
                  aria-label="Sign in to admin dashboard"
                  aria-describedby="submit-help"
                >
                  {isSubmitting ? (
                    <>
                      <div className="loading-spinner mr-3" aria-hidden="true"></div>
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      {/* <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" /> */}
                    </>
                  )}
                </button>
                
                {/* Debug button for testing */}
                <button
                  type="button"
                  onClick={() => {
                    console.log('Testing navigation...');
                    console.log('Current auth state:', { isAuthenticated: useAuth().isAuthenticated, user: useAuth().user, token: useAuth().token });
                    navigate('/admin-dashboard');
                  }}
                  className="mt-4 text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  Test Navigation (Debug)
                </button>
                
                <p id="submit-help" className="text-sm text-gray-600 text-center mt-4 max-w-md mx-auto">
                  Access the admin dashboard to manage companies and students.
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl text-center border border-gray-200">
                <p className="text-sm text-gray-600 font-medium">
                  Default credentials: admin / admin123
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;