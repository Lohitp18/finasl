import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Users, FileText, Edit } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import StatusBadge from '../components/StatusBadge';
import axios from 'axios';

interface Company {
  _id: string;
  companyName: string;
  email: string;
  jobRole?: string;
  vacancies?: number;
  eligibility?: string;
  salary?: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface DashboardData {
  company: Company;
  applicantsCount: number;
}

const CompanyDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/companies/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-screen -mt-16">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-gray-900">Error loading dashboard</h1>
          </div>
        </div>
      </div>
    );
  }

  const { company, applicantsCount } = dashboardData;

  return (
    <div className="min-h-screen bg-gray-50">
      
      
      <div className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Company Dashboard</h1>
            <p className="text-lg text-gray-600">Welcome back, {company.companyName}!</p>
          </div>

          {/* Status Overview */}
          <div className="bg-white p-6 rounded-xl shadow-sm mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Application Status</h2>
                <StatusBadge status={company.status} className="text-sm" />
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-indigo-600">{applicantsCount}</p>
                <p className="text-sm text-gray-600">Total Applications</p>
              </div>
            </div>

            {company.status === 'pending' && (
              <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                <p className="text-yellow-800 text-sm">
                  Your application is under review. You'll be notified once it's approved.
                </p>
              </div>
            )}

            {company.status === 'rejected' && (
              <div className="mt-4 p-4 bg-red-50 rounded-lg">
                <p className="text-red-800 text-sm">
                  Your application was rejected. Please contact admin for more details.
                </p>
              </div>
            )}

            {company.status === 'approved' && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <p className="text-green-800 text-sm">
                  Congratulations! Your company is approved and visible to students.
                </p>
              </div>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex items-center">
                <Building2 className="h-12 w-12 text-indigo-600 bg-indigo-100 p-3 rounded-lg" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Company Status</p>
                  <p className="text-2xl font-bold text-gray-900 capitalize">{company.status}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex items-center">
                <Users className="h-12 w-12 text-green-600 bg-green-100 p-3 rounded-lg" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Applications</p>
                  <p className="text-2xl font-bold text-gray-900">{applicantsCount}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex items-center">
                <FileText className="h-12 w-12 text-blue-600 bg-blue-100 p-3 rounded-lg" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Job Vacancies</p>
                  <p className="text-2xl font-bold text-gray-900">{company.vacancies || 'Not specified'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Company Details */}
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Company Information</h2>
              {!company.jobRole && (
                <Link
                  to="/company-requirements"
                  className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Edit className="h-4 w-4" />
                  <span>Add Requirements</span>
                </Link>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-2">Company Name</h3>
                <p className="text-gray-900 font-semibold">{company.companyName}</p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-2">Email</h3>
                <p className="text-gray-900">{company.email}</p>
              </div>

              {company.jobRole && (
                <>
                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Job Role</h3>
                    <p className="text-gray-900 font-semibold">{company.jobRole}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Vacancies</h3>
                    <p className="text-gray-900">{company.vacancies}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Salary Range</h3>
                    <p className="text-gray-900">{company.salary}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Eligibility</h3>
                    <p className="text-gray-900">{company.eligibility}</p>
                  </div>

                  <div className="md:col-span-2">
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Job Description</h3>
                    <p className="text-gray-900">{company.description}</p>
                  </div>
                </>
              )}
            </div>

            {!company.jobRole && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-blue-800 text-sm">
                  Complete your company profile by adding job requirements to start receiving applications.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDashboard;