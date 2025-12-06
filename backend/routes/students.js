import express from 'express';
import { Student } from '../models/Student.js';

const router = express.Router();

// Student registration
router.post('/register', async (req, res) => {
  try {
    const studentData = req.body;

    // Friendly validations
    const errors = [];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!studentData?.fullName || !String(studentData.fullName).trim()) errors.push({ field: 'fullName', message: 'Full Name is required' });
    if (!studentData?.gender) errors.push({ field: 'gender', message: 'Gender is required' });
    if (!studentData?.dob) errors.push({ field: 'dob', message: 'Date of Birth is required' });
    if (!studentData?.email || !emailRegex.test(String(studentData.email))) errors.push({ field: 'email', message: 'Valid Email is required' });
    if (!studentData?.mobile) errors.push({ field: 'mobile', message: 'Mobile is required' });
    if (!studentData?.state) errors.push({ field: 'state', message: 'State is required' });
    if (!studentData?.district) errors.push({ field: 'district', message: 'District is required' });
    if (!studentData?.permanentAddress) errors.push({ field: 'permanentAddress', message: 'Permanent Address is required' });
    if (!studentData?.pincode) errors.push({ field: 'pincode', message: 'Pincode is required' });
    if (!studentData?.highestQualification) errors.push({ field: 'highestQualification', message: 'Highest Qualification is required' });
    if (!studentData?.college) errors.push({ field: 'college', message: 'College is required' });
    if (!studentData?.university) errors.push({ field: 'university', message: 'University is required' });
    if (!studentData?.location) errors.push({ field: 'location', message: 'College Location is required' });

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    // Check if student already exists by email
    const existingStudent = await Student.findOne({ email: studentData.email });
    if (existingStudent) {
      return res.status(400).json({ success: false, message: 'Student already registered with this email' });
    }

    // Generate a unique 4-digit code (0000-9999) with retry safety
    async function generateUniqueCode() {
      const maxAttempts = 10;
      for (let i = 0; i < maxAttempts; i++) {
        const code = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        const exists = await Student.exists({ uniqueCode: code });
        if (!exists) return code;
      }
      return (Date.now() % 10000).toString().padStart(4, '0');
    }

    const uniqueCode = await generateUniqueCode();

    const student = await Student.create({
      ...studentData,
      uniqueCode,
      attended: false
    });

    res.status(201).json({
      success: true,
      message: 'Student registered successfully!',
      uniqueCode: student.uniqueCode,
      studentId: student._id,
      student: {
        _id: student._id,
        fullName: student.fullName,
        email: student.email,
        mobile: student.mobile,
        uniqueCode: student.uniqueCode,
        attended: student.attended,
      }
    });
  } catch (error) {
    console.error('Student registration error:', error);
    const isValidation = error?.name === 'ValidationError';
    res.status(isValidation ? 400 : 500).json({ success: false, message: isValidation ? 'Validation failed' : 'Registration failed' });
  }
});

// Get all students (for admin purposes)
router.get('/', async (req, res) => {
  try {
    const students = await Student.find()
      .select(
        '_id fullName email mobile state district highestQualification college university createdAt'
      )
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (error) {
    console.error('Fetch all students error:', error);
    res.status(500).json({ message: 'Failed to fetch students' });
  }
});

// Get student by ID
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    console.error('Fetch student error:', error);
    res.status(500).json({ message: 'Failed to fetch student' });
  }
});

export default router;
