import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Attendance = ({ assignedData }) => {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingStudents, setFetchingStudents] = useState(false);

  useEffect(() => {
    if (selectedCourse && selectedSection) {
      fetchStudents();
      fetchAttendanceData();
    }
  }, [selectedCourse, selectedSection, attendanceDate]);

  const fetchStudents = async () => {
    setFetchingStudents(true);
    try {
      const response = await axios.get(`/api/teacher/students/${selectedCourse}/${selectedSection}`);
      setStudents(response.data);
      
      // Initialize attendance records with 'present' as default
      const initialRecords = {};
      response.data.forEach(student => {
        initialRecords[student._id] = 'present';
      });
      setAttendanceRecords(initialRecords);
    } catch (error) {
      console.error('Error fetching students:', error);
      setMessage('Failed to fetch students');
    } finally {
      setFetchingStudents(false);
    }
  };

  const fetchAttendanceData = async () => {
    try {
      // This would fetch existing attendance for the selected date
      // For now, we'll just set a placeholder
      console.log('Fetching attendance data for:', selectedCourse, selectedSection, attendanceDate);
    } catch (error) {
      console.error('Error fetching attendance data:', error);
    }
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const submitAttendance = async () => {
    setLoading(true);
    setMessage('');

    try {
      const attendanceData = Object.keys(attendanceRecords).map(studentId => ({
        studentId,
        courseId: selectedCourse,
        section: selectedSection,
        status: attendanceRecords[studentId],
        date: attendanceDate
      }));

      // Submit each attendance record
      for (const record of attendanceData) {
        await axios.post('/api/teacher/attendance', record);
      }

      setMessage('Attendance recorded successfully');
    } catch (error) {
      console.error('Error recording attendance:', error);
      setMessage('Failed to record attendance');
    } finally {
      setLoading(false);
    }
  };

  // Get course-section combinations from assignedData with null check
  const courseOptions = assignedData && assignedData.courseSections ? assignedData.courseSections : [];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Take Attendance</h2>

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
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input
            type="date"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={!selectedCourse}
          />
        </div>

        <div className="flex items-end">
          <button
            onClick={submitAttendance}
            disabled={loading || !selectedCourse || fetchingStudents}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Attendance'}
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
          <h3 className="text-xl font-semibold mb-4">Student List</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr key={student._id}>
                    <td className="px-6 py-4 whitespace-nowrap">{student.studentId || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{student.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={attendanceRecords[student._id] || 'present'}
                        onChange={(e) => handleAttendanceChange(student._id, e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1"
                      >
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="late">Late</option>
                      </select>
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

export default Attendance;