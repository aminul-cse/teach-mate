import React, { useState, useEffect } from 'react';
import api from '../../api';

const StudentMarks = () => {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMarks();
  }, []);

  const fetchMarks = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/student/marks');
      setMarks(response.data);
    } catch (error) {
      console.error('Error fetching marks:', error);
      setError('Failed to load marks data');
    } finally {
      setLoading(false);
    }
  };

  // Calculate total marks and grade for each course
  const calculatedMarks = marks.map(course => {
    const ctMarks = course.ctMarks || 0;
    const midMarks = course.midMarks || 0;
    const attendanceMarks = course.attendanceMarks || 0;
    const finalMarks = course.finalMarks || 0;
    
    // Adjust weights as needed for your grading system
    const totalMarks = ctMarks + midMarks + attendanceMarks + finalMarks;
    
    let grade = 'F';
    if (totalMarks >= 80) grade = 'A+';
    else if (totalMarks >= 75) grade = 'A';
    else if (totalMarks >= 70) grade = 'A-';
    else if (totalMarks >= 65) grade = 'B+';
    else if (totalMarks >= 60) grade = 'B';
    else if (totalMarks >= 55) grade = 'B-';
    else if (totalMarks >= 50) grade = 'C+';
    else if (totalMarks >= 45) grade = 'C';
    else if (totalMarks >= 40) grade = 'D';
    
    return {
      ...course,
      totalMarks: totalMarks.toFixed(2),
      grade
    };
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">My Marks</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">
          <div className="text-lg">Loading marks data...</div>
        </div>
      ) : calculatedMarks.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Section</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CT Marks</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mid Marks</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Final Marks</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {calculatedMarks.map((course) => (
                <tr key={course._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {course.course?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {course.section}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {course.ctMarks !== undefined ? course.ctMarks : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {course.midMarks !== undefined ? course.midMarks : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {course.attendanceMarks !== undefined ? course.attendanceMarks : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {course.finalMarks !== undefined ? course.finalMarks : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-semibold">
                    {course.totalMarks}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      course.grade === 'A+' || course.grade === 'A' || course.grade === 'A-'
                        ? 'bg-green-100 text-green-800'
                        : course.grade === 'B+' || course.grade === 'B' || course.grade === 'B-'
                        ? 'bg-blue-100 text-blue-800'
                        : course.grade === 'C+' || course.grade === 'C'
                        ? 'bg-yellow-100 text-yellow-800'
                        : course.grade === 'D'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {course.grade}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-gray-500">No marks records found.</div>
          <p className="text-sm mt-2">Your marks will appear here once they are recorded by your teachers.</p>
        </div>
      )}

      {/* Grading System Reference */}
      {calculatedMarks.length > 0 && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Grading System</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
            <div className="flex items-center">
              <span className="w-4 h-4 bg-green-100 rounded-full mr-2"></span>
              <span>A+: 80-100%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-green-100 rounded-full mr-2"></span>
              <span>A: 75-79%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-green-100 rounded-full mr-2"></span>
              <span>A-: 70-74%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-blue-100 rounded-full mr-2"></span>
              <span>B+: 65-69%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-blue-100 rounded-full mr-2"></span>
              <span>B: 60-64%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-blue-100 rounded-full mr-2"></span>
              <span>B-: 55-59%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-yellow-100 rounded-full mr-2"></span>
              <span>C+: 50-54%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-yellow-100 rounded-full mr-2"></span>
              <span>C: 45-49%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-orange-100 rounded-full mr-2"></span>
              <span>D: 40-44%</span>
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 bg-red-100 rounded-full mr-2"></span>
              <span>F: Below 40%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentMarks;