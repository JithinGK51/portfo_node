const express = require('express');
const User = require('../models/User');
const Project = require('../models/Project');
const Contact = require('../models/Contact');
const CursorConfig = require('../models/CursorConfig');
const Resume = require('../models/Resume');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { uploadResume, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(requireAdmin);

// Dashboard overview statistics
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsers,
      totalProjects,
      totalContacts,
      totalCursors,
      recentContacts,
      recentProjects
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Project.countDocuments({ isActive: true }),
      Contact.countDocuments({ isSpam: false }),
      CursorConfig.countDocuments({ isActive: true }),
      Contact.find({ isSpam: false })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name email subject status createdAt'),
      Project.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title status featured createdAt')
    ]);

    // Get monthly statistics
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);

    const [
      monthlyContacts,
      monthlyProjects
    ] = await Promise.all([
      Contact.countDocuments({ 
        createdAt: { $gte: currentMonth },
        isSpam: false 
      }),
      Project.countDocuments({ 
        createdAt: { $gte: currentMonth },
        isActive: true 
      })
    ]);

    res.json({
      overview: {
        totalUsers,
        totalProjects,
        totalContacts,
        totalCursors,
        monthlyContacts,
        monthlyProjects
      },
      recent: {
        contacts: recentContacts,
        projects: recentProjects
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard data' });
  }
});

// Resume management
router.get('/resume', async (req, res) => {
  try {
    const resume = await Resume.findOne({ isActive: true })
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'username');

    res.json({ resume });
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ message: 'Failed to fetch resume' });
  }
});

// Upload new resume
router.post('/resume', uploadResume, handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Deactivate current resume
    await Resume.updateMany({ isActive: true }, { isActive: false });

    // Create new resume record
    const resume = new Resume({
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user._id,
      isActive: true
    });

    await resume.save();

    res.status(201).json({
      message: 'Resume uploaded successfully',
      resume
    });
  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({ message: 'Failed to upload resume' });
  }
});

// Delete resume
router.delete('/resume/:id', async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Soft delete
    resume.isActive = false;
    await resume.save();

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ message: 'Failed to delete resume' });
  }
});

// Get all resumes
router.get('/resumes', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const resumes = await Resume.find()
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'username')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Resume.countDocuments();

    res.json({
      resumes,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({ message: 'Failed to fetch resumes' });
  }
});

// User management
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, role, isActive } = req.query;

    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// Update user status
router.put('/users/:id/status', async (req, res) => {
  try {
    const { isActive, role } = req.body;

    const updateData = {};
    if (isActive !== undefined) updateData.isActive = isActive;
    if (role) updateData.role = role;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Failed to update user' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    // Don't allow deleting yourself
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

// System settings
router.get('/settings', async (req, res) => {
  try {
    // Get default cursor config
    const defaultCursor = await CursorConfig.findOne({ 
      isDefault: true, 
      isActive: true 
    });

    // Get active resume
    const activeResume = await Resume.findOne({ isActive: true });

    res.json({
      defaultCursor,
      activeResume,
      systemInfo: {
        nodeVersion: process.version,
        platform: process.platform,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage()
      }
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ message: 'Failed to fetch settings' });
  }
});

// Export data
router.get('/export/:type', async (req, res) => {
  try {
    const { type } = req.params;
    let data;

    switch (type) {
      case 'projects':
        data = await Project.find({ isActive: true }).select('-__v');
        break;
      case 'contacts':
        data = await Contact.find({ isSpam: false }).select('-__v');
        break;
      case 'cursors':
        data = await CursorConfig.find({ isActive: true }).select('-__v');
        break;
      case 'users':
        data = await User.find({ isActive: true }).select('-password -__v');
        break;
      default:
        return res.status(400).json({ message: 'Invalid export type' });
    }

    res.json({
      type,
      count: data.length,
      data,
      exportedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Failed to export data' });
  }
});

// Backup database (basic implementation)
router.post('/backup', async (req, res) => {
  try {
    const backup = {
      timestamp: new Date().toISOString(),
      projects: await Project.find({ isActive: true }),
      contacts: await Contact.find({ isSpam: false }),
      cursors: await CursorConfig.find({ isActive: true }),
      users: await User.find({ isActive: true }).select('-password'),
      resumes: await Resume.find({ isActive: true })
    };

    res.json({
      message: 'Backup created successfully',
      backup
    });
  } catch (error) {
    console.error('Backup error:', error);
    res.status(500).json({ message: 'Failed to create backup' });
  }
});

module.exports = router;
