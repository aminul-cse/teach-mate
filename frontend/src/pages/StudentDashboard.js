import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import StudentAttendance from '../components/student/StudentAttendance';
import StudentMarks from '../components/student/StudentMarks';
import axios from 'axios';

const StudentDashboard = () => {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudentProfile();
  }, []);

  const fetchStudentProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/student/profile');
      setStudentProfile(response.data);
    } catch (error) {
      console.error('Error fetching student profile:', error);
      setError('Failed to load student profile');
    } finally {
      setLoading(false);
    }
  };

  if (currentUser.role !== 'student') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p>You must be a student to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-lg">Loading your profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold">TeachMate Student Portal</h1>
              </div>
              <div className="ml-6 flex space-x-4">
                <button
                  onClick={() => setActiveTab('attendance')}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'attendance' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Attendance
                </button>
                <button
                  onClick={() => setActiveTab('marks')}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'marks' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Marks
                </button>
              </div>
            </div>
            <div className="flex items-center">
              <span className="mr-4">Welcome, {currentUser.name}</span>
              <button
                onClick={logout}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-xl font-semibold mb-4">Student Information</h2>
            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600"><span className="font-semibold">Name:</span> {currentUser.name}</p>
                <p className="text-gray-600"><span className="font-semibold">Email:</span> {currentUser.email}</p>
                <p className="text-gray-600"><span className="font-semibold">Student ID:</span> {currentUser.studentId || 'Not assigned'}</p>
              </div>
              <div>
                <p className="text-gray-600"><span className="font-semibold">Role:</span> Student</p>
                <p className="text-gray-600"><span className="font-semibold">Access Level:</span> View Only</p>
                <p className="text-gray-600"><span className="font-semibold">Status:</span> Active</p>
              </div>
            </div>
            
          </div>

          {activeTab === 'attendance' && <StudentAttendance />}
          {activeTab === 'marks' && <StudentMarks />}
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;