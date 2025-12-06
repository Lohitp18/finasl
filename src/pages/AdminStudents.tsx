import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, GraduationCap, MapPin, FileText, Download } from 'lucide-react';

import axios from 'axios';
import StatusBadge from '../components/StatusBadge';

interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  address: string;
  resumeUrl?: string;
  companySelected?: {
    companyName: string;
  };
  createdAt: string;
}

const AdminStudents: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/students');
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student => {
    if (filter === 'all') return true;
    if (filter === 'with-company') return student.companySelected;
    if (filter === 'without-company') return !student.companySelected;
    return true;
  });

  const exportData = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Name,Email,Phone,Course,Address,Company,Registration Date\n" +
      filteredStudents.map(student => 
        `"${student.name}","${student.email}","${student.phone}","${student.course}","${student.address}","${student.companySelected?.companyName || 'Not selected'}","${new Date(student.createdAt).toLocaleDateString()}"`
      ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `students_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            <p className="text-lg text-gray-600 mt-4">Loading students...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      
      <div className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                to="/admin-dashboard"
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-1" />
                Back to Dashboard
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Manage Students</h1>
                <p className="text-lg text-gray-600">View and manage student registrations</p>
              </div>
            </div>

            <button
              onClick={exportData}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>

          {/* Stats and Filters */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-2xl font-bold text-blue-600">{students.length}</p>
              <p className="text-sm text-gray-600">Total Students</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg shadow-sm text-center">
              <p className="text-2xl font-bold text-green-600">
                {students.filter(s => s.companySelected).length}
              </p>
              <p className="text-sm text-green-800">With Company</p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg shadow-sm text-center">
              <p className="text-2xl font-bold text-yellow-600">
                {students.filter(s => !s.companySelected).length}
              </p>
              <p className="text-sm text-yellow-800">Without Company</p>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg shadow-sm text-center">
              <p className="text-2xl font-bold text-indigo-600">
                {students.filter(s => s.resumeUrl).length}
              </p>
              <p className="text-sm text-indigo-800">With Resume</p>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {[
                  { key: 'all', label: 'All Students' },
                  { key: 'with-company', label: 'With Company' },
                  { key: 'without-company', label: 'Without Company' }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      filter === tab.key
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Students Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Student Registrations ({filteredStudents.length})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Course
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Selected Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Resume
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Registered
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStudents.map((student) => (
                    <tr key={student._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <User className="h-8 w-8 text-blue-600 bg-blue-100 p-2 rounded-lg mr-3" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">{student.name}</div>
                            <div className="text-sm text-gray-500 flex items-center">
                              <Mail className="h-3 w-3 mr-1" />
                              {student.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <GraduationCap className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{student.course}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {student.companySelected ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {student.companySelected.companyName}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400 italic">Not selected</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {student.resumeUrl ? (
                          <a
                            href={`http://localhost:5000${student.resumeUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center text-blue-600 hover:text-blue-900"
                          >
                            <FileText className="h-4 w-4 mr-1" />
                            <span className="text-sm">View</span>
                          </a>
                        ) : (
                          <span className="text-sm text-gray-400 italic">Not uploaded</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(student.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setSelectedStudent(student)}
                          className="text-blue-600 hover:text-blue-900 hover:bg-blue-50 px-2 py-1 rounded"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredStudents.length === 0 && (
            <div className="text-center py-12">
              <User className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No students</h3>
              <p className="mt-1 text-sm text-gray-500">
                {filter === 'all' 
                  ? 'No students have registered yet.'
                  : `No students found for the selected filter.`
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">{selectedStudent.name}</h2>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <span className="font-medium flex items-center">
                      <Mail className="h-4 w-4 mr-2" />
                      Email:
                    </span>
                    <span className="ml-2">{selectedStudent.email}</span>
                  </div>

                  <div>
                    <span className="font-medium flex items-center">
                      <Phone className="h-4 w-4 mr-2" />
                      Phone:
                    </span>
                    <span className="ml-2">{selectedStudent.phone}</span>
                  </div>

                  <div>
                    <span className="font-medium flex items-center">
                      <GraduationCap className="h-4 w-4 mr-2" />
                      Course:
                    </span>
                    <span className="ml-2">{selectedStudent.course}</span>
                  </div>

                  <div>
                    <span className="font-medium">Registered:</span>
                    <span className="ml-2">{new Date(selectedStudent.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div>
                  <span className="font-medium flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    Address:
                  </span>
                  <p className="mt-2 text-gray-600">{selectedStudent.address}</p>
                </div>

                <div>
                  <span className="font-medium">Selected Company:</span>
                  <span className="ml-2">
                    {selectedStudent.companySelected 
                      ? selectedStudent.companySelected.companyName 
                      : 'Not selected'
                    }
                  </span>
                </div>

                <div>
                  <span className="font-medium">Resume:</span>
                  {selectedStudent.resumeUrl ? (
                    <div className="mt-2">
                      <a
                        href={`http://localhost:5000${selectedStudent.resumeUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-blue-600 hover:text-blue-900"
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        View Resume
                      </a>
                    </div>
                  ) : (
                    <span className="ml-2 text-gray-400 italic">Not uploaded</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;