import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import axios from 'axios';

interface FormData {
  email: string;
  password: string;
}

const CompanyLogin: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/companies/login', data);

      login(response.data.token, {
        id: response.data.company.id,
        role: 'company',
        email: response.data.company.email,
        companyName: response.data.company.companyName
      });

      navigate('/company-dashboard');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50">
      
      <div className="flex items-center justify-center min-h-screen py-16 px-4 sm:px-6 lg:px-8 -mt-16">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Building2 className="h-8 w-8 text-white" />
            </div>
            <h2 className="form-title text-3xl">Company Login</h2>
            <p className="form-subtitle">
              Don't have an account?{' '}
              <Link to="/company-signup" className="font-medium text-blue-600 hover:text-blue-500 transition-colors duration-200">
                Sign up
              </Link>
            </p>
          </div>

          <div className="form-container">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div className="form-field">
                <label className="form-label">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Invalid email format'
                      }
                    })}
                    type="email"
                    className="form-input pl-12"
                    placeholder="Enter your registered company email"
                    aria-describedby="email-help"
                  />
                </div>
                <p id="email-help" className="help-text">Use the email address you registered with</p>
                {errors.email && <p className="error-message">{errors.email.message}</p>}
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
                    placeholder="Enter your company account password"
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
                <p id="password-help" className="help-text">Enter the password for your company account</p>
                {errors.password && <p className="error-message">{errors.password.message}</p>}
              </div>

              <div className="text-center mt-12">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full max-w-md"
                  aria-label="Sign in to company account"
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
                      <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
                    </>
                  )}
                </button>
                <p id="submit-help" className="text-sm text-gray-600 text-center mt-4 max-w-md mx-auto">
                  Access your company dashboard and manage job postings.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyLogin;