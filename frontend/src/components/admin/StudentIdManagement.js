import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState('');
  const [startId, setStartId] = useState('');
  const [endId, setEndId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
    fetchAssignments();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get('/api/admin/students');
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchAssignments = async () => {
    try {
      const response = await axios.get('/api/admin/assignments');
      setAssignments(response.data);
    } catch (error) {
      console.error('Error fetching assignments:', error);
    }
  };

  const generateStudentIds = async () => {
    if (!selectedAssignment || !startId || !endId) {
      setMessage('Please select an assignment and specify ID range');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const start = parseInt(startId);
      const end = parseInt(endId);

      if (isNaN(start) || isNaN(end) || start > end) {
        setMessage('Invalid ID range');
        return;
      }

      // Generate student IDs
      const generatedIds = [];
      for (let i = start; i <= end; i++) {
        generatedIds.push(i.toString());
      }

      // Get the selected assignment to validate range
      const assignment = assignments.find(a => a._id === selectedAssignment);
      if (!assignment) {
        setMessage('Selected assignment not found');
        return;
      }

      // Validate that the range is within assignment bounds
      if (start < assignment.studentIdRange.start || end > assignment.studentIdRange.end) {
        setMessage(`ID range must be within assignment range (${assignment.studentIdRange.start}-${assignment.studentIdRange.end})`);
        return;
      }

      // Create students in batch using assignmentId
      await axios.post('/api/admin/students/batch', {
        assignmentId: selectedAssignment,
        studentIds: generatedIds
      });

      setMessage(`Successfully created ${generatedIds.length} students with login credentials`);
      setStartId('');
      setEndId('');
      fetchStudents();
    } catch (error) {
      console.error('Error generating student IDs:', error);
      setMessage(error.response?.data?.message || 'Failed to generate student IDs');
    } finally {
      setLoading(false);
    }
  };

  const deleteStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to delete student ${studentName}? This action cannot be undone.`)) {
      return;
    }

    try {
      await axios.delete(`/api/admin/students/${studentId}`);
      setMessage('Student deleted successfully');
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
      setMessage(error.response?.data?.message || 'Failed to delete student');
    }
  };

  const deleteStudentsInRange = async (assignmentId, start, end, courseName, section) => {
    if (!window.confirm(`Are you sure you want to delete all students in the range ${start}-${end} for ${courseName} - Section ${section}? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await axios.delete('/api/admin/students/range', {
        data: { assignmentId, startId: start, endId: end }
      });
      setMessage(response.data.message);
      fetchStudents();
    } catch (error) {
      console.error('Error deleting students:', error);
      setMessage(error.response?.data?.message || 'Failed to delete students');
    }
  };

  const deleteAllStudentsInAssignment = async (assignmentId, courseName, section) => {
    if (!window.confirm(`Are you sure you want to delete ALL students in ${courseName} - Section ${section}? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await axios.delete(`/api/admin/students/bulk/${assignmentId}`);
      setMessage(response.data.message);
      fetchStudents();
    } catch (error) {
      console.error('Error deleting students:', error);
      setMessage(error.response?.data?.message || 'Failed to delete students');
    }
  };

  const deleteAssignment = async (assignmentId, courseName, section) => {
    if (!window.confirm(`Are you sure you want to delete the assignment for ${courseName} - Section ${section}? This will remove the ID range but not the students.`)) {
      return;
    }

    try {
      await axios.delete(`/api/admin/assignments/${assignmentId}`);
      setMessage('Assignment and ID range deleted successfully');
      fetchAssignments();
    } catch (error) {
      console.error('Error deleting assignment:', error);
      setMessage(error.response?.data?.message || 'Failed to delete assignment');
    }
  };


  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Student ID Management</h2>

      {/* ID Generation Section */}
      <div className="mb-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Generate Student Accounts</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course & Section</label>
            <select
              value={selectedAssignment}
              onChange={(e) => setSelectedAssignment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Course & Section</option>
              {assignments.map((assignment) => (
                <option key={assignment._id} value={assignment._id}>
                  {assignment.course.code} - Section {assignment.section}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start ID</label>
            <input
              type="number"
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., 101"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End ID</label>
            <input
              type="number"
              value={endId}
              onChange={(e) => setEndId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., 110"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={generateStudentIds}
              disabled={loading || !selectedAssignment}
              className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Generating...' : 'Generate Accounts'}
            </button>
          </div>
        </div>
        
        {/* Show selected assignment range */}
        {selectedAssignment && (
          <div className="mt-4 p-3 bg-blue-50 rounded-md">
            <p className="text-sm text-blue-700">
              <strong>Selected range:</strong> {
                assignments.find(a => a._id === selectedAssignment)?.studentIdRange.start
              } - {
                assignments.find(a => a._id === selectedAssignment)?.studentIdRange.end
              }
            </p>
            <p className="text-sm text-blue-700 mt-1">
              <strong>Login format:</strong> Email: [ID]@school.edu, Password: [ID]
            </p>
          </div>
        )}
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-md ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      {/* Assignments Management Section */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">Student ID Ranges (Assignments)</h3>
        {assignments.length === 0 ? (
          <div className="bg-gray-100 p-4 rounded-md">
            <p className="text-gray-600">No assignments found. Create assignments to define student ID ranges.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Section</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID Range</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {assignments.map((assignment) => (
                  <tr key={assignment._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{assignment.course.code}</div>
                      <div className="text-sm text-gray-500">{assignment.course.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Section {assignment.section}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        {assignment.studentIdRange.start} - {assignment.studentIdRange.end}
                      </span>
                      <div className="text-xs text-gray-500">
                        ({assignment.studentIdRange.end - assignment.studentIdRange.start + 1} IDs)
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => deleteAssignment(assignment._id, assignment.course.name, assignment.section)}
                          className="text-red-600 hover:text-red-900 text-xs text-left"
                        >
                          Delete Assignment
                        </button>
                        <button
                          onClick={() => deleteAllStudentsInAssignment(assignment._id, assignment.course.name, assignment.section)}
                          className="text-red-600 hover:text-red-900 text-xs text-left"
                        >
                          Delete All Students
                        </button>
                        <button
                          onClick={() => deleteStudentsInRange(
                            assignment._id, 
                            assignment.studentIdRange.start, 
                            assignment.studentIdRange.end,
                            assignment.course.name,
                            assignment.section
                          )}
                          className="text-red-600 hover:text-red-900 text-xs text-left"
                        >
                          Delete ID Range Students
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Students List Section */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Existing Students</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Section</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map((student) => (
                <tr key={student._id}>
                  <td className="px-6 py-4 whitespace-nowrap">{student.studentId}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{student.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{student.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{student.section || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex flex-col space-y-1">
                      <button
                        onClick={() => deleteStudent(student._id, student.name)}
                        className="text-red-600 hover:text-red-900 text-xs text-left"
                      >
                        Delete
                      </button>
                      
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {students.length === 0 && (
          <div className="text-center py-8">
            <div className="text-gray-500">No students found.</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentManagement;