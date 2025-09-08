const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const CourseAssignment = require('../models/CourseAssignment');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Login - support email, student ID, or username login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    // Try to find user by email, student ID, or username
    let user = await User.findOne({ 
      $or: [
        { email: email.toLowerCase().trim() },
        { studentId: email.trim() },
        { email: `${email.trim()}@school.edu` } // Try adding @school.edu if not provided
      ]
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Debug log
    console.log('Login attempt:', {
      providedEmail: email,
      foundUser: user.email,
      userStudentId: user.studentId,
      userRole: user.role
    });
    
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      // Debug log for password mismatch
      console.log('Password mismatch:', {
        providedPassword: password,
        storedHash: user.password.substring(0, 20) + '...' // First 20 chars of hash
      });
      
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user._id }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Debug endpoint to check password hashing
router.post('/debug-password', async (req, res) => {
  try {
    const { studentId } = req.body;
    
    // Find the student
    const student = await User.findOne({ 
      $or: [
        { studentId },
        { email: `${studentId}@school.edu` }
      ]
    });
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Test password comparison
    const passwordMatch = await student.comparePassword(studentId);
    const directBcryptMatch = await bcrypt.compare(studentId, student.password);
    
    res.json({
      student: {
        id: student._id,
        studentId: student.studentId,
        email: student.email,
        passwordHash: student.password
      },
      passwordTests: {
        usingCompareMethod: passwordMatch,
        usingDirectBcrypt: directBcryptMatch,
        providedPassword: studentId,
        storedHash: student.password
      }
    });
    
  } catch (error) {
    console.error('Debug error:', error);
    res.status(500).json({ message: 'Debug error: ' + error.message });
  }
});

// Get current user (updated to include studentId)
router.get('/me', auth, async (req, res) => {
  // Populate course information if user is a student
  let userData = {
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role
  };
  
  // Add studentId for students
  if (req.user.role === 'student') {
    userData.studentId = req.user.studentId;
    
    // If you want to include course information in the response
    if (req.user.course) {
      await req.user.populate('course', 'name code');
      userData.course = req.user.course;
      userData.section = req.user.section;
    }
  }
  
  res.json({
    user: userData
  });
});

module.exports = router;