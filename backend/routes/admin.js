const express = require('express');
const User = require('../models/User');
const Course = require('../models/Course');
const CourseAssignment = require('../models/CourseAssignment');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);
router.use(requireRole(['admin']));

// Create teacher account
router.post('/teachers', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'Teacher already exists' });
    }
    
    user = new User({
      name,
      email,
      password,
      role: 'teacher'
    });
    
    await user.save();
    
    res.status(201).json({ message: 'Teacher created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all teachers
router.get('/teachers', async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create course
router.post('/courses', async (req, res) => {
  try {
    const { name, code, description } = req.body;
    
    let course = await Course.findOne({ code });
    if (course) {
      return res.status(400).json({ message: 'Course already exists' });
    }
    
    course = new Course({
      name,
      code,
      description
    });
    
    await course.save();
    
    res.status(201).json({ message: 'Course created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all courses
router.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find().sort({ code: 1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign course to teacher with student ID range

router.post('/assign-course', async (req, res) => {
  try {
    const { teacherId, courseId, section, studentIdStart, studentIdEnd } = req.body;
    
    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Validate student ID range
    if (!studentIdStart || !studentIdEnd || studentIdStart > studentIdEnd) {
      return res.status(400).json({ message: 'Invalid student ID range' });
    }
    
    // Check if assignment already exists
    const existingAssignment = await CourseAssignment.findOne({
      teacher: teacherId,
      course: courseId,
      section
    });
    
    if (existingAssignment) {
      return res.status(400).json({ message: 'Course already assigned to this teacher for the section' });
    }
    
    // Create course assignment with student ID range
    const courseAssignment = new CourseAssignment({
      teacher: teacherId,
      course: courseId,
      section,
      studentIdRange: {
        start: studentIdStart,
        end: studentIdEnd
      }
    });
    
    await courseAssignment.save();
    
    // Also update teacher's assigned courses (for backward compatibility)
    teacher.assignedCourses.push(courseId);
    teacher.assignedSections.push(section);
    await teacher.save();
    
    res.json({ message: 'Course assigned successfully with student ID range' });
  } catch (error) {
    console.error('Error assigning course:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all students
router.get('/students', async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).populate('course');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course sections with student ID ranges
router.get('/course-sections', async (req, res) => {
  try {
    const courseAssignments = await CourseAssignment.find()
      .populate('course', 'name code')
      .populate('teacher', 'name');
    
    const courseSections = courseAssignments.map(assignment => ({
      assignmentId: assignment._id,
      courseId: assignment.course._id,
      courseName: assignment.course.name,
      courseCode: assignment.course.code,
      section: assignment.section,
      teacherName: assignment.teacher.name,
      studentIdRange: assignment.studentIdRange
    }));
    
    res.json(courseSections);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create students in batch with proper password handling
router.post('/students/batch', async (req, res) => {
  try {
    const { assignmentId, studentIds } = req.body;
    
    console.log('Batch student creation request:', { assignmentId, studentIds });
    
    if (!assignmentId || !studentIds || !Array.isArray(studentIds)) {
      return res.status(400).json({ message: 'Assignment ID and student IDs array are required' });
    }
    
    // Get the assignment to validate ID range and get course/section info
    const assignment = await CourseAssignment.findById(assignmentId)
      .populate('course', 'name code');
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    const createdStudents = [];
    const skippedStudents = [];
    
    for (const studentId of studentIds) {
      const studentIdNum = parseInt(studentId);
      
      // Check if student ID is within the valid range
      if (studentIdNum < assignment.studentIdRange.start || studentIdNum > assignment.studentIdRange.end) {
        skippedStudents.push({ studentId, reason: 'Outside valid range' });
        continue;
      }
      
      // Check if student already exists
      const existingStudent = await User.findOne({ 
        $or: [
          { studentId },
          { email: `${studentId}@school.edu` }
        ]
      });
      
      if (existingStudent) {
        skippedStudents.push({ studentId, reason: 'Already exists' });
        continue;
      }
      
      try {
        // Create student - password will be automatically hashed by the pre-save hook
        const student = new User({
          name: `Student ${studentId}`,
          email: `${studentId}@school.edu`,
          password: studentId, // This will be hashed by the pre-save hook
          role: 'student',
          studentId: studentId,
          course: assignment.course._id,
          section: assignment.section
        });
        
        await student.save();
        createdStudents.push({
          id: studentId,
          email: student.email,
          password: studentId // Store the plain text password for reference
        });
        
        console.log(`Created student: ${studentId}`);
      } catch (error) {
        console.error(`Error creating student ${studentId}:`, error);
        skippedStudents.push({ studentId, reason: 'Creation failed: ' + error.message });
      }
    }
    
    // Prepare login instructions for the created students
    const loginInstructions = createdStudents.map(student => 
      `ID: ${student.id}, Email: ${student.email}, Password: ${student.password}`
    );
    
    res.json({ 
      message: `Batch creation completed`,
      created: createdStudents.length,
      skipped: skippedStudents.length,
      details: {
        createdStudents,
        skippedStudents
      },
      loginInstructions
    });
    
  } catch (error) {
    console.error('Error in batch student creation:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Get all assignments with student ID ranges
router.get('/assignments', async (req, res) => {
  try {
    const assignments = await CourseAssignment.find()
      .populate('teacher', 'name email')
      .populate('course', 'name code');
    
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove assignment
router.delete('/assignments/:id', async (req, res) => {
  try {
    const assignment = await CourseAssignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    // Also remove from teacher's assigned courses
    const teacher = await User.findById(assignment.teacher);
    if (teacher) {
      const courseIndex = teacher.assignedCourses.indexOf(assignment.course);
      if (courseIndex > -1) {
        teacher.assignedCourses.splice(courseIndex, 1);
        teacher.assignedSections.splice(courseIndex, 1);
        await teacher.save();
      }
    }
    
    await CourseAssignment.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Assignment removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get valid student ID ranges for signup validation
router.get('/valid-student-ranges', async (req, res) => {
  try {
    const assignments = await CourseAssignment.find()
      .select('studentIdRange course section')
      .populate('course', 'name code');
    
    const validRanges = assignments.map(assignment => ({
      start: assignment.studentIdRange.start,
      end: assignment.studentIdRange.end,
      course: assignment.course.name,
      courseCode: assignment.course.code,
      section: assignment.section
    }));
    
    res.json(validRanges);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add these delete endpoints to your existing admin.js file

// Delete teacher
router.delete('/teachers/:id', async (req, res) => {
  try {
    const teacherId = req.params.id;
    
    // Check if teacher exists
    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    // Check if teacher has any assignments
    const assignments = await CourseAssignment.find({ teacher: teacherId });
    if (assignments.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete teacher with active course assignments. Please remove assignments first.' 
      });
    }
    
    await User.findByIdAndDelete(teacherId);
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete course
router.delete('/courses/:id', async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if course has any assignments
    const assignments = await CourseAssignment.find({ course: courseId });
    if (assignments.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete course with active assignments. Please remove assignments first.' 
      });
    }
    
    // Check if any students are enrolled in this course
    const students = await User.find({ course: courseId, role: 'student' });
    if (students.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete course with enrolled students. Please reassign or delete students first.' 
      });
    }
    
    await Course.findByIdAndDelete(courseId);
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete student ID range (assignment)
router.delete('/assignments/:id', async (req, res) => {
  try {
    const assignmentId = req.params.id;
    
    const assignment = await CourseAssignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    // Check if there are students in this range
    const students = await User.find({ 
      course: assignment.course, 
      section: assignment.section,
      role: 'student' 
    });
    
    if (students.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete assignment with enrolled students. Please delete or reassign students first.' 
      });
    }
    
    // Remove from teacher's assigned courses
    const teacher = await User.findById(assignment.teacher);
    if (teacher) {
      const courseIndex = teacher.assignedCourses.indexOf(assignment.course);
      if (courseIndex > -1) {
        teacher.assignedCourses.splice(courseIndex, 1);
        teacher.assignedSections.splice(courseIndex, 1);
        await teacher.save();
      }
    }
    
    await CourseAssignment.findByIdAndDelete(assignmentId);
    res.json({ message: 'Assignment and student ID range deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete multiple students by ID range
router.delete('/students/range', async (req, res) => {
  try {
    const { assignmentId, startId, endId } = req.body;
    
    if (!assignmentId || !startId || !endId) {
      return res.status(400).json({ message: 'Assignment ID and student ID range are required' });
    }
    
    const assignment = await CourseAssignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    // Convert to numbers for comparison
    const startNum = parseInt(startId);
    const endNum = parseInt(endId);
    
    if (isNaN(startNum) || isNaN(endNum) || startNum > endNum) {
      return res.status(400).json({ message: 'Invalid student ID range' });
    }
    
    // Check if range is within assignment range
    if (startNum < assignment.studentIdRange.start || endNum > assignment.studentIdRange.end) {
      return res.status(400).json({ 
        message: `ID range must be within assignment range (${assignment.studentIdRange.start}-${assignment.studentIdRange.end})` 
      });
    }
    
    // Find and delete students in the range
    const result = await User.deleteMany({
      role: 'student',
      course: assignment.course,
      section: assignment.section,
      studentId: { 
        $in: Array.from({ length: endNum - startNum + 1 }, (_, i) => (startNum + i).toString())
      }
    });
    
    res.json({ 
      message: `Deleted ${result.deletedCount} students from ID range ${startId}-${endId}` 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete individual student
router.delete('/students/:id', async (req, res) => {
  try {
    const studentId = req.params.id;
    
    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    await User.findByIdAndDelete(studentId);
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk delete students by assignment
router.delete('/students/bulk/:assignmentId', async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId;
    
    const assignment = await CourseAssignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    // Delete all students in this assignment
    const result = await User.deleteMany({
      role: 'student',
      course: assignment.course,
      section: assignment.section
    });
    
    res.json({ 
      message: `Deleted ${result.deletedCount} students from ${assignment.course.name} - Section ${assignment.section}` 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router;