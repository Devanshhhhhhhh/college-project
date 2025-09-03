const express = require('express');
const User = require('../models/User');
const QRBin = require('../models/QRBin');
const WasteReport = require('../models/WasteReport');
const { auth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Admin only
router.get('/dashboard', auth, requireAdmin, async (req, res) => {
  try {
    // Get overall statistics
    const userStats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: {
            $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
          },
          totalPoints: { $sum: '$rewardPoints' },
          totalScans: { $sum: '$stats.totalScans' },
          totalReports: { $sum: '$stats.reportsSubmitted' }
        }
      }
    ]);

    const binStats = await QRBin.aggregate([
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
          correctSegregations: { $sum: '$stats.correctSegregations' }
        }
      }
    ]);

    const reportStats = await WasteReport.aggregate([
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          pendingReports: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          resolvedReports: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          },
          totalPointsAwarded: { $sum: '$rewardPoints' }
        }
      }
    ]);

    // Get recent activity
    const recentUsers = await User.find({ isActive: true })
      .select('name email role createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentReports = await WasteReport.find()
      .populate('reportedBy', 'name email')
      .select('title status reportedAt wasteType')
      .sort({ reportedAt: -1 })
      .limit(5);

    const recentScans = await QRBin.find({ 'stats.lastScan': { $exists: true } })
      .populate('assignedTo.userId', 'name')
      .select('binNumber binType stats.lastScan stats.totalScans')
      .sort({ 'stats.lastScan': -1 })
      .limit(5);

    // Calculate compliance rate
    const overallStats = userStats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      totalPoints: 0,
      totalScans: 0,
      totalReports: 0
    };

    const binOverallStats = binStats[0] || {
      totalBins: 0,
      activeBins: 0,
      assignedBins: 0,
      totalScans: 0,
      correctSegregations: 0
    };

    const reportOverallStats = reportStats[0] || {
      totalReports: 0,
      pendingReports: 0,
      resolvedReports: 0,
      totalPointsAwarded: 0
    };

    const complianceRate = binOverallStats.totalScans > 0 
      ? Math.round((binOverallStats.correctSegregations / binOverallStats.totalScans) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers: overallStats.totalUsers,
          activeUsers: overallStats.activeUsers,
          totalBins: binOverallStats.totalBins,
          activeBins: binOverallStats.activeBins,
          totalReports: reportOverallStats.totalReports,
          pendingReports: reportOverallStats.pendingReports,
          complianceRate,
          totalPoints: overallStats.totalPoints
        },
        recentActivity: {
          users: recentUsers,
          reports: recentReports,
          scans: recentScans
        }
      }
    });

  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard data'
    });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get detailed analytics
// @access  Admin only
router.get('/analytics', auth, requireAdmin, async (req, res) => {
  try {
    const { period = 'month' } = req.query;

    let dateFilter = {};
    const now = new Date();
    
    if (period === 'week') {
      dateFilter = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
    } else if (period === 'month') {
      dateFilter = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
    } else if (period === 'year') {
      dateFilter = { $gte: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) };
    }

    // User registration trends
    const userTrends = await User.aggregate([
      {
        $match: {
          createdAt: dateFilter
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // Waste type distribution
    const wasteTypeDistribution = await WasteReport.aggregate([
      {
        $match: {
          reportedAt: dateFilter
        }
      },
      {
        $group: {
          _id: '$wasteType',
          count: { $sum: 1 }
        }
      }
    ]);

    // Bin type distribution
    const binTypeDistribution = await QRBin.aggregate([
      {
        $group: {
          _id: '$binType',
          count: { $sum: 1 },
          totalScans: { $sum: '$stats.totalScans' },
          correctSegregations: { $sum: '$stats.correctSegregations' }
        }
      }
    ]);

    // User role distribution
    const userRoleDistribution = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          totalPoints: { $sum: '$rewardPoints' }
        }
      }
    ]);

    // Top performing areas
    const topAreas = await WasteReport.aggregate([
      {
        $match: {
          reportedAt: dateFilter
        }
      },
      {
        $group: {
          _id: '$location.area',
          reportCount: { $sum: 1 },
          avgPoints: { $avg: '$rewardPoints' }
        }
      },
      {
        $sort: { reportCount: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      success: true,
      data: {
        period,
        userTrends,
        wasteTypeDistribution,
        binTypeDistribution,
        userRoleDistribution,
        topAreas
      }
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
});

// @route   GET /api/admin/reports
// @desc    Get admin reports with filters
// @access  Admin only
router.get('/reports', auth, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      wasteType,
      priority,
      dateFrom,
      dateTo
    } = req.query;

    const query = {};

    // Apply filters
    if (status) query.status = status;
    if (wasteType) query.wasteType = wasteType;
    if (priority) query.priority = priority;
    
    if (dateFrom || dateTo) {
      query.reportedAt = {};
      if (dateFrom) query.reportedAt.$gte = new Date(dateFrom);
      if (dateTo) query.reportedAt.$lte = new Date(dateTo);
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
    console.error('Get admin reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reports'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get admin user management
// @access  Admin only
router.get('/users', auth, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      role,
      level,
      isActive,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Apply filters
    if (role) query.role = role;
    if (level) query.level = level;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      select: '-password',
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 }
    };

    const users = await User.paginate(query, options);

    res.json({
      success: true,
      data: {
        users: users.docs,
        pagination: {
          page: users.page,
          limit: users.limit,
          totalDocs: users.totalDocs,
          totalPages: users.totalPages,
          hasNextPage: users.hasNextPage,
          hasPrevPage: users.hasPrevPage
        }
      }
    });

  } catch (error) {
    console.error('Get admin users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
});

// @route   GET /api/admin/bins
// @desc    Get admin bin management
// @access  Admin only
router.get('/bins', auth, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      binType,
      status,
      area,
      assigned,
      sortBy = 'createdAt',
      sortOrder = 'desc'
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
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 }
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
    console.error('Get admin bins error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bins'
    });
  }
});

// @route   POST /api/admin/bulk-assign
// @desc    Bulk assign bins to users
// @access  Admin only
router.post('/bulk-assign', auth, requireAdmin, async (req, res) => {
  try {
    const { assignments } = req.body;

    if (!assignments || !Array.isArray(assignments)) {
      return res.status(400).json({
        success: false,
        message: 'Assignments array is required'
      });
    }

    const results = [];

    for (const assignment of assignments) {
      const { binId, userId } = assignment;

      try {
        const bin = await QRBin.findById(binId);
        const user = await User.findById(userId);

        if (!bin || !user) {
          results.push({
            binId,
            userId,
            success: false,
            message: !bin ? 'Bin not found' : 'User not found'
          });
          continue;
        }

        await bin.assignToUser(userId, req.user.userId);

        // Add bin to user's assigned bins
        user.assignedBins.push({
          binId: bin._id,
          binType: bin.binType,
          assignedAt: new Date()
        });
        await user.save();

        results.push({
          binId,
          userId,
          success: true,
          message: 'Assigned successfully'
        });

      } catch (error) {
        results.push({
          binId,
          userId,
          success: false,
          message: error.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;

    res.json({
      success: true,
      message: `${successCount} out of ${assignments.length} assignments completed`,
      data: {
        results,
        summary: {
          total: assignments.length,
          successful: successCount,
          failed: assignments.length - successCount
        }
      }
    });

  } catch (error) {
    console.error('Bulk assign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bulk assignment'
    });
  }
});

// @route   GET /api/admin/export
// @desc    Export data for reporting
// @access  Admin only
router.get('/export', auth, requireAdmin, async (req, res) => {
  try {
    const { type, format = 'json' } = req.query;

    let data = {};

    switch (type) {
      case 'users':
        data = await User.find({}).select('-password');
        break;
      case 'bins':
        data = await QRBin.find({}).populate('assignedTo.userId', 'name email');
        break;
      case 'reports':
        data = await WasteReport.find({}).populate('reportedBy', 'name email');
        break;
      case 'statistics':
        const userStats = await User.aggregate([
          {
            $group: {
              _id: null,
              totalUsers: { $sum: 1 },
              activeUsers: { $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] } },
              totalPoints: { $sum: '$rewardPoints' }
            }
          }
        ]);
        const binStats = await QRBin.aggregate([
          {
            $group: {
              _id: null,
              totalBins: { $sum: 1 },
              activeBins: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } }
            }
          }
        ]);
        const reportStats = await WasteReport.aggregate([
          {
            $group: {
              _id: null,
              totalReports: { $sum: 1 },
              resolvedReports: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } }
            }
          }
        ]);
        data = {
          users: userStats[0] || {},
          bins: binStats[0] || {},
          reports: reportStats[0] || {}
        };
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid export type'
        });
    }

    if (format === 'csv') {
      // TODO: Implement CSV export
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${type}_export.csv`);
      res.send('CSV export not implemented yet');
    } else {
      res.json({
        success: true,
        data: {
          type,
          format,
          timestamp: new Date(),
          data
        }
      });
    }

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during export'
    });
  }
});

module.exports = router;
