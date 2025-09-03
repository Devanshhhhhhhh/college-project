const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const WasteReport = require('../models/WasteReport');
const User = require('../models/User');
const { auth, requireAdmin, requireCollector } = require('../middleware/auth');
const Joi = require('joi');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/waste-reports';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'waste-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Validation schemas
const createReportSchema = Joi.object({
  title: Joi.string().min(5).max(100).required(),
  description: Joi.string().min(10).max(500).required(),
  wasteType: Joi.string().valid('dry', 'wet', 'hazardous', 'mixed', 'illegal_dumping').required(),
  wasteAmount: Joi.string().valid('small', 'medium', 'large', 'bulk').default('medium'),
  estimatedWeight: Joi.number().min(0),
  location: Joi.object({
    address: Joi.object({
      street: Joi.string().required(),
      city: Joi.string().required(),
      state: Joi.string().required(),
      pincode: Joi.string().required()
    }).required(),
    coordinates: Joi.object({
      latitude: Joi.number().min(-90).max(90),
      longitude: Joi.number().min(-180).max(180)
    }).optional(),
    area: Joi.string(),
    ward: Joi.string(),
    landmark: Joi.string()
  }).required(),
  category: Joi.string().valid('household', 'commercial', 'public_space', 'construction', 'medical', 'other').default('household'),
  urgency: Joi.string().valid('normal', 'urgent', 'emergency').default('normal'),
  isAnonymous: Joi.boolean().default(false),
  contactPreference: Joi.string().valid('email', 'phone', 'app_notification').default('app_notification')
});

// @route   POST /api/waste/report
// @desc    Create a new waste report
// @access  Private
router.post('/report', auth, upload.array('photos', 5), async (req, res) => {
  try {
    // Validate input
    const { error, value } = createReportSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => detail.message)
      });
    }

    const {
      title,
      description,
      wasteType,
      wasteAmount,
      estimatedWeight,
      location,
      category,
      urgency,
      isAnonymous,
      contactPreference
    } = value;

    // Generate report ID
    const reportId = WasteReport.generateReportId();

    // Process uploaded photos
    const photos = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        photos.push({
          url: `/uploads/waste-reports/${file.filename}`,
          filename: file.filename,
          uploadedAt: new Date()
        });
      }
    }

    // Create waste report
    const wasteReport = new WasteReport({
      reportId,
      title,
      description,
      reportedBy: req.user.userId,
      location,
      wasteType,
      wasteAmount,
      estimatedWeight,
      photos,
      category,
      urgency,
      isAnonymous,
      contactPreference,
      aiAnalysis: {
        primaryWasteType: wasteType,
        confidence: 0,
        detectedObjects: [],
        analysisTimestamp: new Date(),
        modelVersion: '1.0'
      }
    });

    await wasteReport.save();

    // Update user statistics
    const user = await User.findById(req.user.userId);
    if (user) {
      user.stats.photosUploaded += photos.length;
      user.stats.reportsSubmitted += 1;
      user.stats.lastActivity = new Date();
      await user.save();
    }

    // TODO: Trigger AI analysis for photos
    // await analyzeWastePhotos(wasteReport);

    res.status(201).json({
      success: true,
      message: 'Waste report created successfully',
      data: {
        report: wasteReport
      }
    });

  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during report creation'
    });
  }
});

// @route   GET /api/waste/reports
// @desc    Get waste reports with filters and pagination
// @access  Private
router.get('/reports', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      wasteType,
      category,
      priority,
      reportedBy
    } = req.query;

    const query = {};

    // Apply filters
    if (status) query.status = status;
    if (wasteType) query.wasteType = wasteType;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    if (reportedBy) query.reportedBy = reportedBy;

    // If user is not admin, only show their reports or public reports
    const user = await User.findById(req.user.userId);
    if (user.role === 'citizen') {
      query.$or = [
        { reportedBy: req.user.userId },
        { isAnonymous: false }
      ];
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      populate: [
        {
          path: 'reportedBy',
          select: 'name email phone'
        },
        {
          path: 'assignedTo.userId',
          select: 'name email phone'
        }
      ],
      sort: { reportedAt: -1 }
    };

    const reports = await WasteReport.paginate(query, options);

    res.json({
      success: true,
      data: {
        reports: reports.docs,
        pagination: {
          page: reports.page,
          limit: reports.limit,
          totalDocs: reports.totalDocs,
          totalPages: reports.totalPages,
          hasNextPage: reports.hasNextPage,
          hasPrevPage: reports.hasPrevPage
        }
      }
    });

  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reports'
    });
  }
});

// @route   GET /api/waste/reports/:id
// @desc    Get waste report by ID
// @access  Private
router.get('/reports/:id', auth, async (req, res) => {
  try {
    const report = await WasteReport.findById(req.params.id)
      .populate('reportedBy', 'name email phone')
      .populate('assignedTo.userId', 'name email phone')
      .populate('verification.verifiedBy', 'name email')
      .populate('resolution.resolvedBy', 'name email');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check if user has access to this report
    const user = await User.findById(req.user.userId);
    if (user.role === 'citizen' && report.reportedBy._id.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: {
        report
      }
    });

  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching report'
    });
  }
});

// @route   PUT /api/waste/reports/:id/verify
// @desc    Verify waste report
// @access  Admin only
router.put('/reports/:id/verify', auth, requireAdmin, async (req, res) => {
  try {
    const { verificationNotes } = req.body;

    const report = await WasteReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    await report.verifyReport(req.user.userId, verificationNotes);

    // Award points to reporter
    const reporter = await User.findById(report.reportedBy);
    if (reporter) {
      await reporter.addRewardPoints(20);
    }

    res.json({
      success: true,
      message: 'Report verified successfully',
      data: {
        report: report
      }
    });

  } catch (error) {
    console.error('Verify report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during report verification'
    });
  }
});

// @route   PUT /api/waste/reports/:id/assign
// @desc    Assign report to collector/admin
// @access  Admin only
router.put('/reports/:id/assign', auth, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const report = await WasteReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await report.assignToUser(userId, req.user.userId);

    res.json({
      success: true,
      message: 'Report assigned successfully',
      data: {
        report: report
      }
    });

  } catch (error) {
    console.error('Assign report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during report assignment'
    });
  }
});

// @route   PUT /api/waste/reports/:id/resolve
// @desc    Resolve waste report
// @access  Collector/Admin
router.put('/reports/:id/resolve', auth, requireCollector, async (req, res) => {
  try {
    const { resolutionNotes, actionTaken, cost = 0 } = req.body;

    if (!resolutionNotes || !actionTaken) {
      return res.status(400).json({
        success: false,
        message: 'Resolution notes and action taken are required'
      });
    }

    const report = await WasteReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    await report.resolveReport(req.user.userId, resolutionNotes, actionTaken, cost);

    res.json({
      success: true,
      message: 'Report resolved successfully',
      data: {
        report: report
      }
    });

  } catch (error) {
    console.error('Resolve report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during report resolution'
    });
  }
});

// @route   POST /api/waste/analyze-photo
// @desc    Analyze waste photo with AI
// @access  Private
router.post('/analyze-photo', auth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Photo is required'
      });
    }

    // TODO: Implement AI analysis
    // This is a placeholder for the AI analysis
    const aiAnalysis = {
      primaryWasteType: 'dry',
      confidence: 85,
      detectedObjects: [
        {
          name: 'plastic_bottle',
          confidence: 90,
          boundingBox: { x: 100, y: 100, width: 50, height: 100 }
        }
      ],
      analysisTimestamp: new Date(),
      modelVersion: '1.0'
    };

    res.json({
      success: true,
      message: 'Photo analyzed successfully',
      data: {
        analysis: aiAnalysis,
        photoUrl: `/uploads/waste-reports/${req.file.filename}`
      }
    });

  } catch (error) {
    console.error('Analyze photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during photo analysis'
    });
  }
});

// @route   GET /api/waste/nearby
// @desc    Find nearby waste reports
// @access  Private
router.get('/nearby', auth, async (req, res) => {
  try {
    const { latitude, longitude, maxDistance = 5000 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const coordinates = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude)
    };

    const reports = await WasteReport.findNearbyReports(coordinates, parseInt(maxDistance));

    res.json({
      success: true,
      data: {
        reports: reports.map(report => ({
          id: report._id,
          title: report.title,
          wasteType: report.wasteType,
          status: report.status,
          location: report.location,
          reportedAt: report.reportedAt,
          timeSinceReport: report.timeSinceReport
        })),
        count: reports.length
      }
    });

  } catch (error) {
    console.error('Find nearby reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while finding nearby reports'
    });
  }
});

// @route   GET /api/waste/statistics
// @desc    Get waste report statistics
// @access  Admin only
router.get('/statistics', auth, requireAdmin, async (req, res) => {
  try {
    const stats = await WasteReport.getStatistics();

    const wasteTypeStats = await WasteReport.aggregate([
      {
        $group: {
          _id: '$wasteType',
          count: { $sum: 1 },
          totalPoints: { $sum: '$rewardPoints' }
        }
      }
    ]);

    const categoryStats = await WasteReport.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        overall: stats,
        byWasteType: wasteTypeStats,
        byCategory: categoryStats
      }
    });

  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
});

module.exports = router;
