const express = require('express');
const Project = require('../models/Project');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateProject } = require('../middleware/validation');
const { uploadProjectImages, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// Get all projects (public)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      tags,
      featured,
      status,
      search
    } = req.query;

    const query = { isActive: true };

    // Apply filters
    if (category) {
      query.category = category;
    }

    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : tags.split(',');
      query.tags = { $in: tagArray };
    }

    if (featured !== undefined) {
      query.featured = featured === 'true';
    }

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } }
      ];
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { order: 1, createdAt: -1 },
      populate: []
    };

    const projects = await Project.find(query)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const total = await Project.countDocuments(query);

    res.json({
      projects,
      pagination: {
        current: options.page,
        pages: Math.ceil(total / options.limit),
        total
      }
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Failed to fetch projects' });
  }
});

// Get single project (public)
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ project });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ message: 'Failed to fetch project' });
  }
});

// Get project categories and tags (public)
router.get('/meta/categories', async (req, res) => {
  try {
    const categories = await Project.distinct('category', { isActive: true });
    const tags = await Project.distinct('tags', { isActive: true });
    
    res.json({ categories, tags });
  } catch (error) {
    console.error('Get meta error:', error);
    res.status(500).json({ message: 'Failed to fetch categories and tags' });
  }
});

// Admin routes - Create project
router.post('/', authenticateToken, requireAdmin, uploadProjectImages, handleUploadError, validateProject, async (req, res) => {
  try {
    const projectData = req.body;
    
    // Handle uploaded images
    if (req.files && req.files.length > 0) {
      projectData.images = req.files.map((file, index) => ({
        url: `/uploads/projects/${file.filename}`,
        alt: projectData.imageAlts?.[index] || '',
        isMain: index === 0
      }));
    }

    // Parse arrays from string inputs
    if (typeof projectData.technologies === 'string') {
      projectData.technologies = projectData.technologies.split(',').map(t => t.trim());
    }
    if (typeof projectData.tags === 'string') {
      projectData.tags = projectData.tags.split(',').map(t => t.trim().toLowerCase());
    }
    if (typeof projectData.features === 'string') {
      projectData.features = projectData.features.split(',').map(f => f.trim());
    }

    const project = new Project(projectData);
    await project.save();

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Failed to create project' });
  }
});

// Admin routes - Update project
router.put('/:id', authenticateToken, requireAdmin, uploadProjectImages, handleUploadError, validateProject, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const updateData = req.body;

    // Handle new uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file, index) => ({
        url: `/uploads/projects/${file.filename}`,
        alt: updateData.imageAlts?.[index] || '',
        isMain: false
      }));
      
      // Add new images to existing ones
      updateData.images = [...(project.images || []), ...newImages];
    }

    // Parse arrays from string inputs
    if (typeof updateData.technologies === 'string') {
      updateData.technologies = updateData.technologies.split(',').map(t => t.trim());
    }
    if (typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map(t => t.trim().toLowerCase());
    }
    if (typeof updateData.features === 'string') {
      updateData.features = updateData.features.split(',').map(f => f.trim());
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Project updated successfully',
      project: updatedProject
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Failed to update project' });
  }
});

// Admin routes - Delete project
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Soft delete by setting isActive to false
    project.isActive = false;
    await project.save();

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Failed to delete project' });
  }
});

// Admin routes - Get all projects (including inactive)
router.get('/admin/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      status,
      isActive
    } = req.query;

    const query = {};

    if (category) query.category = category;
    if (status) query.status = status;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const projects = await Project.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Project.countDocuments(query);

    res.json({
      projects,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get admin projects error:', error);
    res.status(500).json({ message: 'Failed to fetch projects' });
  }
});

// Admin routes - Update project order
router.put('/admin/reorder', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { projects } = req.body; // Array of { id, order }

    if (!Array.isArray(projects)) {
      return res.status(400).json({ message: 'Projects must be an array' });
    }

    const updatePromises = projects.map(({ id, order }) =>
      Project.findByIdAndUpdate(id, { order }, { new: true })
    );

    await Promise.all(updatePromises);

    res.json({ message: 'Project order updated successfully' });
  } catch (error) {
    console.error('Reorder projects error:', error);
    res.status(500).json({ message: 'Failed to reorder projects' });
  }
});

module.exports = router;
