import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import TeacherManagement from '../components/admin/TeacherManagement';
import CourseManagement from '../components/admin/CourseManagement';
import AssignmentManagement from '../components/admin/AssignmentManagement';
import StudentIdManagement from '../components/admin/StudentIdManagement';

const AdminDashboard = () => {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('teachers');

  if (currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p>You must be an administrator to access this page.</p>
        </div>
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
                <h1 className="text-xl font-bold">TeachMate Admin Panel</h1>
              </div>
              <div className="ml-6 flex space-x-4">
                <button
                  onClick={() => setActiveTab('teachers')}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'teachers' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Teachers
                </button>
                <button
                  onClick={() => setActiveTab('courses')}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'courses' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Courses
                </button>
                <button
                  onClick={() => setActiveTab('assignments')}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'assignments' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Assignments
                </button>
                <button
                onClick={() => setActiveTab('students')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'students' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                Student IDs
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
          {activeTab === 'teachers' && <TeacherManagement />}
          {activeTab === 'courses' && <CourseManagement />}
          {activeTab === 'assignments' && <AssignmentManagement />}
          {activeTab === 'students' && <StudentIdManagement />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;