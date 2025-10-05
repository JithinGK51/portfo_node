const express = require('express');
const CursorConfig = require('../models/CursorConfig');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateCursorConfig } = require('../middleware/validation');
const { uploadCursorAssets, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// Get all cursor configurations (public)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { type, isDefault } = req.query;
    
    const query = { isActive: true };
    if (type) query.type = type;
    if (isDefault !== undefined) query.isDefault = isDefault === 'true';

    const cursors = await CursorConfig.find(query)
      .sort({ isDefault: -1, createdAt: -1 })
      .populate('createdBy', 'username');

    res.json({ cursors });
  } catch (error) {
    console.error('Get cursor configs error:', error);
    res.status(500).json({ message: 'Failed to fetch cursor configurations' });
  }
});

// Get default cursor configuration (public)
router.get('/default', async (req, res) => {
  try {
    const defaultCursor = await CursorConfig.findOne({ 
      isDefault: true, 
      isActive: true 
    });

    if (!defaultCursor) {
      // Return a basic default configuration
      const basicDefault = {
        name: 'Default Circle',
        type: 'circle',
        settings: {
          size: 20,
          color: {
            light: '#000000',
            dark: '#ffffff'
          },
          speed: 1
        },
        accessibility: {
          reducedMotion: false,
          highContrast: false,
          largeSize: false
        }
      };
      return res.json({ cursor: basicDefault });
    }

    res.json({ cursor: defaultCursor });
  } catch (error) {
    console.error('Get default cursor error:', error);
    res.status(500).json({ message: 'Failed to fetch default cursor configuration' });
  }
});

// Get single cursor configuration (public)
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const cursor = await CursorConfig.findOne({
      _id: req.params.id,
      isActive: true
    }).populate('createdBy', 'username');

    if (!cursor) {
      return res.status(404).json({ message: 'Cursor configuration not found' });
    }

    res.json({ cursor });
  } catch (error) {
    console.error('Get cursor config error:', error);
    res.status(500).json({ message: 'Failed to fetch cursor configuration' });
  }
});

// Admin routes - Create cursor configuration
router.post('/', authenticateToken, requireAdmin, uploadCursorAssets, handleUploadError, validateCursorConfig, async (req, res) => {
  try {
    const cursorData = req.body;

    // Handle uploaded assets
    if (req.files && req.files.length > 0) {
      if (cursorData.type === 'custom') {
        const svgFile = req.files.find(file => file.mimetype === 'image/svg+xml');
        const modelFile = req.files.find(file => 
          file.mimetype === 'model/gltf+json' || 
          file.mimetype === 'application/octet-stream'
        );

        if (svgFile) {
          cursorData.settings.custom.svg = `/uploads/cursors/${svgFile.filename}`;
        }

        if (modelFile) {
          cursorData.settings.custom.model = {
            url: `/uploads/cursors/${modelFile.filename}`,
            scale: cursorData.settings.custom?.model?.scale || 1
          };
        }
      }
    }

    // Set createdBy
    cursorData.createdBy = req.user._id;

    const cursor = new CursorConfig(cursorData);
    await cursor.save();

    res.status(201).json({
      message: 'Cursor configuration created successfully',
      cursor
    });
  } catch (error) {
    console.error('Create cursor config error:', error);
    res.status(500).json({ message: 'Failed to create cursor configuration' });
  }
});

// Admin routes - Update cursor configuration
router.put('/:id', authenticateToken, requireAdmin, uploadCursorAssets, handleUploadError, validateCursorConfig, async (req, res) => {
  try {
    const cursor = await CursorConfig.findById(req.params.id);
    if (!cursor) {
      return res.status(404).json({ message: 'Cursor configuration not found' });
    }

    const updateData = req.body;

    // Handle new uploaded assets
    if (req.files && req.files.length > 0) {
      if (updateData.type === 'custom') {
        const svgFile = req.files.find(file => file.mimetype === 'image/svg+xml');
        const modelFile = req.files.find(file => 
          file.mimetype === 'model/gltf+json' || 
          file.mimetype === 'application/octet-stream'
        );

        if (svgFile) {
          updateData.settings.custom.svg = `/uploads/cursors/${svgFile.filename}`;
        }

        if (modelFile) {
          updateData.settings.custom.model = {
            url: `/uploads/cursors/${modelFile.filename}`,
            scale: updateData.settings.custom?.model?.scale || 1
          };
        }
      }
    }

    const updatedCursor = await CursorConfig.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Cursor configuration updated successfully',
      cursor: updatedCursor
    });
  } catch (error) {
    console.error('Update cursor config error:', error);
    res.status(500).json({ message: 'Failed to update cursor configuration' });
  }
});

// Admin routes - Delete cursor configuration
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const cursor = await CursorConfig.findById(req.params.id);
    if (!cursor) {
      return res.status(404).json({ message: 'Cursor configuration not found' });
    }

    // Don't allow deletion of default cursor
    if (cursor.isDefault) {
      return res.status(400).json({ 
        message: 'Cannot delete default cursor configuration' 
      });
    }

    // Soft delete by setting isActive to false
    cursor.isActive = false;
    await cursor.save();

    res.json({ message: 'Cursor configuration deleted successfully' });
  } catch (error) {
    console.error('Delete cursor config error:', error);
    res.status(500).json({ message: 'Failed to delete cursor configuration' });
  }
});

// Admin routes - Set default cursor configuration
router.put('/:id/default', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const cursor = await CursorConfig.findById(req.params.id);
    if (!cursor) {
      return res.status(404).json({ message: 'Cursor configuration not found' });
    }

    if (!cursor.isActive) {
      return res.status(400).json({ 
        message: 'Cannot set inactive cursor as default' 
      });
    }

    // Set this cursor as default (the pre-save hook will unset others)
    cursor.isDefault = true;
    await cursor.save();

    res.json({
      message: 'Default cursor configuration updated successfully',
      cursor
    });
  } catch (error) {
    console.error('Set default cursor error:', error);
    res.status(500).json({ message: 'Failed to set default cursor configuration' });
  }
});

// Admin routes - Get all cursor configurations (including inactive)
router.get('/admin/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      isActive,
      isDefault
    } = req.query;

    const query = {};

    if (type) query.type = type;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (isDefault !== undefined) query.isDefault = isDefault === 'true';

    const cursors = await CursorConfig.find(query)
      .sort({ isDefault: -1, createdAt: -1 })
      .populate('createdBy', 'username')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CursorConfig.countDocuments(query);

    res.json({
      cursors,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get admin cursor configs error:', error);
    res.status(500).json({ message: 'Failed to fetch cursor configurations' });
  }
});

// Admin routes - Duplicate cursor configuration
router.post('/:id/duplicate', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const originalCursor = await CursorConfig.findById(req.params.id);
    if (!originalCursor) {
      return res.status(404).json({ message: 'Cursor configuration not found' });
    }

    const duplicatedCursor = new CursorConfig({
      ...originalCursor.toObject(),
      _id: undefined,
      name: `${originalCursor.name} (Copy)`,
      isDefault: false,
      createdBy: req.user._id
    });

    await duplicatedCursor.save();

    res.status(201).json({
      message: 'Cursor configuration duplicated successfully',
      cursor: duplicatedCursor
    });
  } catch (error) {
    console.error('Duplicate cursor config error:', error);
    res.status(500).json({ message: 'Failed to duplicate cursor configuration' });
  }
});

module.exports = router;
