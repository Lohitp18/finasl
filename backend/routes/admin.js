import express from 'express';
import { Admin } from '../models/Admin.js';
import { Company } from '../models/Company.js';
import { Student } from '../models/Student.js';
import { generateToken, authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find admin by username
    const admin = await Admin.findOne({ username, isActive: true });
    if (!admin) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await admin.comparePassword(password);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    // Generate token
    const token = generateToken({ 
      id: admin._id, 
      role: admin.role,
      username: admin.username,
      permissions: admin.permissions
    });

    res.json({
      message: 'Login successful!',
      token,
      admin: admin.toPublicJSON()
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

// Get admin profile
router.get('/profile', authenticateAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select('-password');
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    res.json(admin);
  } catch (error) {
    console.error('Get admin profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

// 🎯 ADMIN DASHBOARD - Requires authentication
router.get('/dashboard', authenticateAdmin, async (req, res) => {
  try {
    // Get basic stats and pending companies
    const [stats, pendingCompanies] = await Promise.all([
      // Get basic statistics
      Promise.all([
        Student.countDocuments(),
        Company.countDocuments(),
        Company.countDocuments({ status: 'pending' }),
        Company.countDocuments({ status: 'approved' }),
        Company.countDocuments({ status: 'rejected' })
      ]),
      
      // Get pending companies for approval
      Company.find({ status: 'pending' })
        .select('companyName companySector contactPerson contactEmail contactPhone createdAt requirementsSubmitted requirementsSubmittedAt')
        .sort({ createdAt: -1 })
    ]);

    const adminData = {
      // 📊 Basic Stats
      stats: {
        totalStudents: stats[0],
        totalCompanies: stats[1],
        pendingCompanies: stats[2],
        approvedCompanies: stats[3],
        rejectedCompanies: stats[4]
      },

      // 🏢 Companies Pending Approval
      pendingCompanies: pendingCompanies.map(company => ({
        _id: company._id,
        companyName: company.companyName,
        companySector: company.companySector,
        contactPerson: company.contactPerson,
        contactEmail: company.contactEmail,
        contactPhone: company.contactPhone,
        createdAt: company.createdAt,
        requirementsSubmitted: company.requirementsSubmitted,
        requirementsSubmittedAt: company.requirementsSubmittedAt
      }))
    };

    res.json({
      success: true,
      message: 'Admin data retrieved successfully',
      data: adminData
    });

  } catch (error) {
    console.error('Admin data error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch admin data',
      error: error.message 
    });
  }
});

// 🎯 APPROVE COMPANY - Requires authentication
router.put('/company/:id/approve', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { adminNotes, specialInstructions } = req.body;
    
    const updatedCompany = await Company.findByIdAndUpdate(
      id, 
      { 
        status: 'approved',
        approvalDate: new Date(),
        approvedBy: req.user.id,
        adminNotes: adminNotes || '',
        specialInstructions: specialInstructions || '',
        lastUpdated: new Date()
      }, 
      { new: true, runValidators: true }
    );

    if (!updatedCompany) {
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    res.json({
      success: true,
      message: 'Company approved successfully!',
      company: {
        _id: updatedCompany._id,
        companyName: updatedCompany.companyName,
        status: updatedCompany.status,
        approvalDate: updatedCompany.approvalDate,
        approvedBy: updatedCompany.approvedBy
      }
    });

  } catch (error) {
    console.error('Company approval error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to approve company',
      error: error.message 
    });
  }
});

// 🎯 REJECT COMPANY - Requires authentication
router.put('/company/:id/reject', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, adminNotes } = req.body;
    
    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }
    
    const updatedCompany = await Company.findByIdAndUpdate(
      id, 
      { 
        status: 'rejected',
        rejectionReason: reason,
        rejectionDate: new Date(),
        rejectedBy: req.user.id,
        adminNotes: adminNotes || '',
        lastUpdated: new Date()
      }, 
      { new: true, runValidators: true }
    );

    if (!updatedCompany) {
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    res.json({
      success: true,
      message: 'Company rejected successfully!',
      company: {
        _id: updatedCompany._id,
        companyName: updatedCompany.companyName,
        status: updatedCompany.status,
        rejectionReason: updatedCompany.rejectionReason,
        rejectionDate: updatedCompany.rejectionDate
      }
    });

  } catch (error) {
    console.error('Company rejection error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to reject company',
      error: error.message 
    });
  }
});

// 🎯 VERIFY COMPANY - Requires authentication
router.put('/company/:id/verify', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { verificationNotes } = req.body;
    
    const updatedCompany = await Company.findByIdAndUpdate(
      id, 
      { 
        isVerified: true,
        verificationDate: new Date(),
        verifiedBy: req.user.id,
        adminNotes: verificationNotes || '',
        lastUpdated: new Date()
      }, 
      { new: true, runValidators: true }
    );

    if (!updatedCompany) {
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    res.json({
      success: true,
      message: 'Company verified successfully!',
      company: {
        _id: updatedCompany._id,
        companyName: updatedCompany.companyName,
        isVerified: updatedCompany.isVerified,
        verificationDate: updatedCompany.verificationDate
      }
    });

  } catch (error) {
    console.error('Company verification error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to verify company',
      error: error.message 
    });
  }
});

// 🎯 GET COMPANY DETAILS - Requires authentication
router.get('/company/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const company = await Company.findById(id);
    
    if (!company) {
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    res.json({
      success: true,
      company: company
    });

  } catch (error) {
    console.error('Get company details error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch company details',
      error: error.message 
    });
  }
});

// 🎯 UPDATE COMPANY ADMIN NOTES - Requires authentication
router.put('/company/:id/notes', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { adminNotes, specialInstructions } = req.body;
    
    const updatedCompany = await Company.findByIdAndUpdate(
      id, 
      { 
        adminNotes: adminNotes || '',
        specialInstructions: specialInstructions || '',
        lastUpdated: new Date()
      }, 
      { new: true, runValidators: true }
    );

    if (!updatedCompany) {
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    res.json({
      success: true,
      message: 'Company notes updated successfully!',
      company: {
        _id: updatedCompany._id,
        companyName: updatedCompany.companyName,
        adminNotes: updatedCompany.adminNotes,
        specialInstructions: updatedCompany.specialInstructions
      }
    });

  } catch (error) {
    console.error('Update company notes error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update company notes',
      error: error.message 
    });
  }
});

// 🎯 GET ALL STUDENTS FOR ADMIN - Requires authentication
router.get('/students', authenticateAdmin, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search,
      course,
      qualification
    } = req.query;

    // Build filter
    const filter = {};
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } }
      ];
    }
    if (qualification) filter.highestQualification = qualification;
    // Optional: course filter can be applied to college or university
    if (course) {
      filter.$or = (filter.$or || []).concat([
        { college: { $regex: course, $options: 'i' } },
        { university: { $regex: course, $options: 'i' } }
      ]);
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get students with pagination
    const [students, total] = await Promise.all([
      Student.find(filter)
        .select('_id fullName email mobile state district highestQualification college university permanentAddress createdAt uniqueCode attended')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Student.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      students,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch students',
      error: error.message 
    });
  }
});

// 🎯 GET ALL COMPANIES FOR ADMIN - Requires authentication
router.get('/companies', authenticateAdmin, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      sector,
      search 
    } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (sector) filter.companySector = sector;
    if (search) {
      filter.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { contactEmail: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get companies with pagination
    const [companies, total] = await Promise.all([
      Company.find(filter)
        .select('companyName companySector contactPerson contactEmail contactPhone status createdAt lastUpdated adminNotes requirementsSubmitted requirementsSubmittedAt vacancies executives accommodation transportation interviewProcess facilities aptitudeOnline writtenTest')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Company.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      companies: companies.map(company => ({
        ...company.toObject(),
        fullAddress: company.fullAddress,
        primaryContact: company.primaryContact
      })),
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch companies',
      error: error.message 
    });
  }
});

// Create new admin (super admin only)
router.post('/create', authenticateAdmin, async (req, res) => {
  try {
    // Check if current admin is super admin
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Only super admins can create new admins' });
    }

    const { username, email, password, fullName, role, permissions } = req.body;

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ 
      $or: [{ username }, { email }] 
    });
    
    if (existingAdmin) {
      return res.status(400).json({ message: 'Username or email already exists' });
    }

    // Create new admin
    const newAdmin = await Admin.create({
      username,
      email,
      password,
      fullName,
      role: role || 'admin',
      permissions: permissions || ['view_stats']
    });

    res.status(201).json({
      message: 'Admin created successfully!',
      admin: newAdmin.toPublicJSON()
    });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({ message: 'Failed to create admin' });
  }
});

export default router;