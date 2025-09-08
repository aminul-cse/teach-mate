import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Attendance from '../components/teacher/Attendance';
import Marks from '../components/teacher/Marks';
import axios from 'axios';

const TeacherDashboard = () => {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [assignedData, setAssignedData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAssignedData();
  }, []);

  const fetchAssignedData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get('/api/teacher/assigned');
      
      // Format the data for easier use in components
      const formattedData = {
        assignedCourses: response.data.assignedCourses || [],
        assignedSections: response.data.assignedSections || [],
        // Create combined array of course-section objects
        courseSections: response.data.assignedCourses ? response.data.assignedCourses.map((course, index) => ({
          courseId: course._id,
          courseName: course.name,
          courseCode: course.code,
          section: response.data.assignedSections[index]
        })) : []
      };
      
      setAssignedData(formattedData);
    } catch (error) {
      console.error('Error fetching assigned data:', error);
      if (error.response) {
        // The request was made and the server responded with a status code
        setError(`Server error: ${error.response.status} - ${error.response.data.message}`);
      } else if (error.request) {
        // The request was made but no response was received
        setError('Network error: Could not connect to the server. Please make sure the backend is running.');
      } else {
        // Something happened in setting up the request
        setError('Error: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (currentUser.role !== 'teacher') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p>You must be a teacher to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-lg">Loading your courses...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Courses</h2>
          <p className="mb-4 text-gray-700">{error}</p>
          <div className="mb-4 p-3 bg-blue-100 text-blue-700 rounded-md">
            <p className="font-semibold">Troubleshooting tips:</p>
            <ul className="list-disc list-inside mt-2 text-sm">
              <li>Make sure the backend server is running on port 5000</li>
              <li>Check that the MongoDB connection is working</li>
              <li>Verify that you have courses assigned to your teacher account</li>
            </ul>
          </div>
          <button
            onClick={fetchAssignedData}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Try Again
          </button>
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
                <h1 className="text-xl font-bold">TeachMate Teacher Panel</h1>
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
            <h2 className="text-xl font-semibold mb-4">Your Assigned Courses & Sections</h2>
            {assignedData && assignedData.courseSections && assignedData.courseSections.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assignedData.courseSections.map((courseSection, index) => (
                  <div key={index} className="border rounded-lg p-4 bg-indigo-50">
                    <h3 className="font-semibold text-indigo-800">{courseSection.courseName}</h3>
                    <p className="text-gray-600">Code: {courseSection.courseCode}</p>
                    <p className="text-gray-600">Section: {courseSection.section}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No courses assigned yet. Please contact administrator.</p>
            )}
          </div>

          {activeTab === 'attendance' && <Attendance assignedData={assignedData} />}
          {activeTab === 'marks' && <Marks assignedData={assignedData} />}
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;