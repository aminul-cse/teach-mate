import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Marks = ({ assignedData }) => {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [markType, setMarkType] = useState('ctMarks');
  const [students, setStudents] = useState([]);
  const [marksData, setMarksData] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingStudents, setFetchingStudents] = useState(false);

  useEffect(() => {
    if (selectedCourse && selectedSection) {
      fetchStudents();
      fetchMarksData();
    }
  }, [selectedCourse, selectedSection, markType]);

  const fetchStudents = async () => {
    setFetchingStudents(true);
    try {
      const response = await axios.get(`/api/teacher/students/${selectedCourse}/${selectedSection}`);
      setStudents(response.data);
      
      // Initialize marks data with empty values
      const initialMarks = {};
      response.data.forEach(student => {
        initialMarks[student._id] = '';
      });
      setMarksData(initialMarks);
    } catch (error) {
      console.error('Error fetching students:', error);
      setMessage('Failed to fetch students');
    } finally {
      setFetchingStudents(false);
    }
  };

  const fetchMarksData = async () => {
    try {
      // This would fetch existing marks for the selected course and section
      // For now, we'll just set a placeholder
      console.log('Fetching marks data for:', selectedCourse, selectedSection, markType);
    } catch (error) {
      console.error('Error fetching marks data:', error);
    }
  };

  const handleMarksChange = (studentId, value) => {
    setMarksData(prev => ({
      ...prev,
      [studentId]: value
    }));
  };

  const submitMarks = async () => {
    setLoading(true);
    setMessage('');

    try {
      const marksToSubmit = Object.keys(marksData).map(studentId => ({
        studentId,
        courseId: selectedCourse,
        section: selectedSection,
        [markType]: marksData[studentId] ? parseInt(marksData[studentId]) : 0
      }));

      // Submit each marks record
      for (const record of marksToSubmit) {
        await axios.post('/api/teacher/marks', record);
      }

      setMessage('Marks recorded successfully');
    } catch (error) {
      console.error('Error recording marks:', error);
      setMessage('Failed to record marks');
    } finally {
      setLoading(false);
    }
  };

  // Get course-section combinations from assignedData with null check
  const courseOptions = assignedData && assignedData.courseSections ? assignedData.courseSections : [];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Input Marks</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Course & Section</label>
          <select
            value={`${selectedCourse}-${selectedSection}`}
            onChange={(e) => {
              const [courseId, section] = e.target.value.split('-');
              setSelectedCourse(courseId);
              setSelectedSection(section);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={courseOptions.length === 0}
          >
            <option value="">Select Course & Section</option>
            {courseOptions.map((option, index) => (
              <option key={index} value={`${option.courseId}-${option.section}`}>
                {option.courseName} - Section {option.section}
              </option>
            ))}
          </select>
          {courseOptions.length === 0 && (
            <p className="text-sm text-gray-500 mt-1">No courses assigned to you</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mark Type</label>
          <select
            value={markType}
            onChange={(e) => setMarkType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={!selectedCourse}
          >
            <option value="ctMarks">CT Marks</option>
            <option value="midMarks">Mid Term Marks</option>
            <option value="attendanceMarks">Attendance Marks</option>
            <option value="finalMarks">Final Marks</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={submitMarks}
            disabled={loading || !selectedCourse || fetchingStudents}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Marks'}
          </button>
        </div>
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-md ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      {fetchingStudents && (
        <div className="mb-4 p-3 bg-blue-100 text-blue-700 rounded-md">
          Loading students...
        </div>
      )}

      {selectedCourse && students.length > 0 && !fetchingStudents && (
        <div>
          <h3 className="text-xl font-semibold mb-4">Student Marks</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Marks</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr key={student._id}>
                    <td className="px-6 py-4 whitespace-nowrap">{student.studentId || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{student.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={marksData[student._id] || ''}
                        onChange={(e) => handleMarksChange(student._id, e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 w-20"
                        placeholder="0-100"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedCourse && students.length === 0 && !fetchingStudents && (
        <div className="bg-yellow-100 p-4 rounded-md">
          <p className="text-yellow-700">No students found for this course and section.</p>
        </div>
      )}
    </div>
  );
};

export default Marks;