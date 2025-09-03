const express = require('express');
const QRCode = require('qrcode');
const QRBin = require('../models/QRBin');
const User = require('../models/User');
const { auth, requireAdmin, requireCollector } = require('../middleware/auth');
const Joi = require('joi');

const router = express.Router();

// Validation schemas
const createBinSchema = Joi.object({
  binType: Joi.string().valid('dry', 'wet', 'hazardous').required(),
  binSize: Joi.string().valid('small', 'medium', 'large').default('medium'),
  binColor: Joi.string().required(),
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
    ward: Joi.string()
  }).required(),
  collectionSchedule: Joi.object({
    frequency: Joi.string().valid('daily', 'alternate_days', 'weekly', 'biweekly').default('daily'),
    preferredTime: Joi.string().default('09:00')
  }).optional()
});

const scanBinSchema = Joi.object({
  qrCode: Joi.string().required(),
  isCorrectSegregation: Joi.boolean().required(),
  wasteAmount: Joi.number().min(0).default(0),
  notes: Joi.string().max(200)
});

// @route   POST /api/qr/generate
// @desc    Generate QR codes for bins
// @access  Admin only
router.post('/generate', auth, requireAdmin, async (req, res) => {
  try {
    const { count = 1, binType, binSize = 'medium', binColor } = req.body;

    if (!count || count < 1 || count > 100) {
      return res.status(400).json({
        success: false,
        message: 'Count must be between 1 and 100'
      });
    }

    const generatedBins = [];

    for (let i = 0; i < count; i++) {
      // Generate unique QR code
      const qrCode = `SWEEP_${binType.toUpperCase()}_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      
      // Generate QR code image
      const qrImageUrl = await QRCode.toDataURL(qrCode, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      // Generate bin number
      const binNumber = QRBin.generateBinNumber(binType, 'GEN');

      const bin = new QRBin({
        qrCode,
        qrImageUrl,
        binType,
        binSize,
        binColor,
        binNumber,
        createdBy: req.user.userId
      });

      await bin.save();
      generatedBins.push(bin);
    }

    res.status(201).json({
      success: true,
      message: `${count} QR codes generated successfully`,
      data: {
        bins: generatedBins.map(bin => ({
          id: bin._id,
          qrCode: bin.qrCode,
          qrImageUrl: bin.qrImageUrl,
          binNumber: bin.binNumber,
          binType: bin.binType,
          binSize: bin.binSize,
          binColor: bin.binColor
        }))
      }
    });

  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during QR generation'
    });
  }
});

// @route   POST /api/qr/create-bin
// @desc    Create a new bin with QR code
// @access  Admin only
router.post('/create-bin', auth, requireAdmin, async (req, res) => {
  try {
    // Validate input
    const { error, value } = createBinSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => detail.message)
      });
    }

    const { binType, binSize, binColor, location, collectionSchedule } = value;

    // Generate unique QR code
    const qrCode = `SWEEP_${binType.toUpperCase()}_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    
    // Generate QR code image
    const qrImageUrl = await QRCode.toDataURL(qrCode, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Generate bin number
    const binNumber = QRBin.generateBinNumber(binType, location.area);

    const bin = new QRBin({
      qrCode,
      qrImageUrl,
      binType,
      binSize,
      binColor,
      binNumber,
      location,
      collectionSchedule,
      createdBy: req.user.userId
    });

    await bin.save();

    res.status(201).json({
      success: true,
      message: 'Bin created successfully',
      data: {
        bin: bin
      }
    });

  } catch (error) {
    console.error('Create bin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bin creation'
    });
  }
});

// @route   POST /api/qr/scan
// @desc    Scan QR code and record waste collection
// @access  Collector only
router.post('/scan', auth, requireCollector, async (req, res) => {
  try {
    // Validate input
    const { error, value } = scanBinSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => detail.message)
      });
    }

    const { qrCode, isCorrectSegregation, wasteAmount, notes } = value;

    // Find bin by QR code
    const bin = await QRBin.findOne({ qrCode });
    if (!bin) {
      return res.status(404).json({
        success: false,
        message: 'QR code not found'
      });
    }

    if (bin.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Bin is not active'
      });
    }

    // Record the scan
    await bin.recordScan(isCorrectSegregation, wasteAmount);

    // Update user statistics if bin is assigned
    if (bin.assignedTo.userId) {
      const user = await User.findById(bin.assignedTo.userId);
      if (user) {
        user.stats.totalScans += 1;
        if (isCorrectSegregation) {
          user.stats.correctSegregations += 1;
          // Award points for correct segregation
          await user.addRewardPoints(10);
        }
        user.stats.lastActivity = new Date();
        await user.save();
      }
    }

    res.json({
      success: true,
      message: 'Scan recorded successfully',
      data: {
        bin: bin.getSummary(),
        scanResult: {
          isCorrectSegregation,
          wasteAmount,
          timestamp: new Date(),
          complianceRate: bin.complianceRate
        }
      }
    });

  } catch (error) {
    console.error('Scan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during scan'
    });
  }
});

// @route   GET /api/qr/bins
// @desc    Get all bins with pagination and filters
// @access  Admin only
router.get('/bins', auth, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      binType,
      status,
      area,
      assigned
    } = req.query;

    const query = {};

    // Apply filters
    if (binType) query.binType = binType;
    if (status) query.status = status;
    if (area) query['location.area'] = area;
    if (assigned === 'true') {
      query['assignedTo.userId'] = { $exists: true, $ne: null };
    } else if (assigned === 'false') {
      query['assignedTo.userId'] = { $exists: false };
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      populate: {
        path: 'assignedTo.userId',
        select: 'name email phone'
      },
      sort: { createdAt: -1 }
    };

    const bins = await QRBin.paginate(query, options);

    res.json({
      success: true,
      data: {
        bins: bins.docs,
        pagination: {
          page: bins.page,
          limit: bins.limit,
          totalDocs: bins.totalDocs,
          totalPages: bins.totalPages,
          hasNextPage: bins.hasNextPage,
          hasPrevPage: bins.hasPrevPage
        }
      }
    });

  } catch (error) {
    console.error('Get bins error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bins'
    });
  }
});

// @route   GET /api/qr/bins/:id
// @desc    Get bin by ID
// @access  Admin/Collector
router.get('/bins/:id', auth, async (req, res) => {
  try {
    const bin = await QRBin.findById(req.params.id)
      .populate('assignedTo.userId', 'name email phone')
      .populate('createdBy', 'name email');

    if (!bin) {
      return res.status(404).json({
        success: false,
        message: 'Bin not found'
      });
    }

    res.json({
      success: true,
      data: {
        bin
      }
    });

  } catch (error) {
    console.error('Get bin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bin'
    });
  }
});

// @route   PUT /api/qr/bins/:id/assign
// @desc    Assign bin to user
// @access  Admin only
router.put('/bins/:id/assign', auth, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const bin = await QRBin.findById(req.params.id);
    if (!bin) {
      return res.status(404).json({
        success: false,
        message: 'Bin not found'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Assign bin to user
    await bin.assignToUser(userId, req.user.userId);

    // Add bin to user's assigned bins
    user.assignedBins.push({
      binId: bin._id,
      binType: bin.binType,
      assignedAt: new Date()
    });
    await user.save();

    res.json({
      success: true,
      message: 'Bin assigned successfully',
      data: {
        bin: bin.getSummary()
      }
    });

  } catch (error) {
    console.error('Assign bin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bin assignment'
    });
  }
});

// @route   PUT /api/qr/bins/:id/status
// @desc    Update bin status
// @access  Admin only
router.put('/bins/:id/status', auth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['active', 'inactive', 'maintenance', 'replaced'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required'
      });
    }

    const bin = await QRBin.findById(req.params.id);
    if (!bin) {
      return res.status(404).json({
        success: false,
        message: 'Bin not found'
      });
    }

    bin.status = status;
    await bin.save();

    res.json({
      success: true,
      message: 'Bin status updated successfully',
      data: {
        bin: bin.getSummary()
      }
    });

  } catch (error) {
    console.error('Update bin status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during status update'
    });
  }
});

// @route   GET /api/qr/nearby
// @desc    Find nearby bins
// @access  Public (with auth)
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

    const bins = await QRBin.findNearbyBins(coordinates, parseInt(maxDistance));

    res.json({
      success: true,
      data: {
        bins: bins.map(bin => bin.getSummary()),
        count: bins.length
      }
    });

  } catch (error) {
    console.error('Find nearby bins error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while finding nearby bins'
    });
  }
});

// @route   GET /api/qr/statistics
// @desc    Get QR bin statistics
// @access  Admin only
router.get('/statistics', auth, requireAdmin, async (req, res) => {
  try {
    const stats = await QRBin.aggregate([
      {
        $group: {
          _id: null,
          totalBins: { $sum: 1 },
          activeBins: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          assignedBins: {
            $sum: { $cond: [{ $ne: ['$assignedTo.userId', null] }, 1, 0] }
          },
          totalScans: { $sum: '$stats.totalScans' },
          correctSegregations: { $sum: '$stats.correctSegregations' },
          totalWasteCollected: { $sum: '$stats.totalWasteCollected' }
        }
      }
    ]);

    const binTypeStats = await QRBin.aggregate([
      {
        $group: {
          _id: '$binType',
          count: { $sum: 1 },
          totalScans: { $sum: '$stats.totalScans' },
          correctSegregations: { $sum: '$stats.correctSegregations' }
        }
      }
    ]);

    const result = stats[0] || {
      totalBins: 0,
      activeBins: 0,
      assignedBins: 0,
      totalScans: 0,
      correctSegregations: 0,
      totalWasteCollected: 0
    };

    result.complianceRate = result.totalScans > 0 
      ? Math.round((result.correctSegregations / result.totalScans) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        overall: result,
        byType: binTypeStats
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
