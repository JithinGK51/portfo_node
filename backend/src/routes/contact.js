const express = require('express');
const Contact = require('../models/Contact');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateContact } = require('../middleware/validation');
const rateLimit = require('express-rate-limit');

const router = express.Router();

// Rate limiting for contact form
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // limit each IP to 3 contact form submissions per windowMs
  message: 'Too many contact form submissions, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Submit contact form (public)
router.post('/', contactLimiter, validateContact, async (req, res) => {
  try {
    const { name, email, subject, message, inquiryType } = req.body;

    // Basic spam detection
    const spamScore = calculateSpamScore({ name, email, subject, message });
    
    // Check for duplicate submissions in the last hour
    const recentSubmission = await Contact.findOne({
      email,
      createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) }
    });

    if (recentSubmission) {
      return res.status(429).json({
        message: 'Please wait before submitting another message'
      });
    }

    const contact = new Contact({
      name,
      email,
      subject,
      message,
      inquiryType: inquiryType || 'general',
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      spamScore,
      isSpam: spamScore > 70
    });

    await contact.save();

    // TODO: Send email notification to admin
    // await sendContactNotification(contact);

    res.status(201).json({
      message: 'Message sent successfully! We\'ll get back to you soon.',
      id: contact._id
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
});

// Admin routes - Get all contact messages
router.get('/admin', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      priority,
      inquiryType,
      isSpam,
      search
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (inquiryType) query.inquiryType = inquiryType;
    if (isSpam !== undefined) query.isSpam = isSpam === 'true';

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Contact.countDocuments(query);

    res.json({
      contacts,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ message: 'Failed to fetch contact messages' });
  }
});

// Admin routes - Get single contact message
router.get('/admin/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact message not found' });
    }

    res.json({ contact });
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({ message: 'Failed to fetch contact message' });
  }
});

// Admin routes - Update contact status
router.put('/admin/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, priority } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({ message: 'Contact message not found' });
    }

    res.json({
      message: 'Contact status updated successfully',
      contact
    });
  } catch (error) {
    console.error('Update contact status error:', error);
    res.status(500).json({ message: 'Failed to update contact status' });
  }
});

// Admin routes - Mark as spam/not spam
router.put('/admin/:id/spam', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { isSpam } = req.body;

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { isSpam: Boolean(isSpam) },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({ message: 'Contact message not found' });
    }

    res.json({
      message: `Contact marked as ${isSpam ? 'spam' : 'not spam'}`,
      contact
    });
  } catch (error) {
    console.error('Update spam status error:', error);
    res.status(500).json({ message: 'Failed to update spam status' });
  }
});

// Admin routes - Delete contact message
router.delete('/admin/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact message not found' });
    }

    res.json({ message: 'Contact message deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ message: 'Failed to delete contact message' });
  }
});

// Admin routes - Get contact statistics
router.get('/admin/stats/overview', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await Contact.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          new: { $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] } },
          read: { $sum: { $cond: [{ $eq: ['$status', 'read'] }, 1, 0] } },
          replied: { $sum: { $cond: [{ $eq: ['$status', 'replied'] }, 1, 0] } },
          spam: { $sum: { $cond: ['$isSpam', 1, 0] } },
          thisMonth: {
            $sum: {
              $cond: [
                { $gte: ['$createdAt', new Date(new Date().getFullYear(), new Date().getMonth(), 1)] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const inquiryTypes = await Contact.aggregate([
      { $group: { _id: '$inquiryType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      overview: stats[0] || {
        total: 0,
        new: 0,
        read: 0,
        replied: 0,
        spam: 0,
        thisMonth: 0
      },
      inquiryTypes
    });
  } catch (error) {
    console.error('Get contact stats error:', error);
    res.status(500).json({ message: 'Failed to fetch contact statistics' });
  }
});

// Simple spam detection function
function calculateSpamScore({ name, email, subject, message }) {
  let score = 0;

  // Check for excessive caps
  const capsRatio = (message.match(/[A-Z]/g) || []).length / message.length;
  if (capsRatio > 0.7) score += 20;

  // Check for excessive exclamation marks
  const exclamationCount = (message.match(/!/g) || []).length;
  if (exclamationCount > 5) score += 15;

  // Check for spam keywords
  const spamKeywords = ['free', 'win', 'prize', 'click here', 'urgent', 'act now'];
  const lowerMessage = message.toLowerCase();
  spamKeywords.forEach(keyword => {
    if (lowerMessage.includes(keyword)) score += 10;
  });

  // Check for excessive links
  const linkCount = (message.match(/https?:\/\/[^\s]+/g) || []).length;
  if (linkCount > 3) score += 25;

  // Check for repeated characters
  const repeatedChars = message.match(/(.)\1{4,}/g);
  if (repeatedChars) score += 15;

  return Math.min(score, 100);
}

module.exports = router;
