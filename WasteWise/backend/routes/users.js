const express = require('express');
const User = require('../models/User');
const { auth, requireAdmin } = require('../middleware/auth');
const Joi = require('joi');

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users with pagination and filters
// @access  Admin only
router.get('/', auth, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      role,
      level,
      isActive,
      search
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
      sort: { createdAt: -1 }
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
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Admin only
router.get('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        user
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user'
    });
  }
});

// @route   PUT /api/users/:id/role
// @desc    Update user role
// @access  Admin only
router.put('/:id/role', auth, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;

    if (!role || !['citizen', 'collector', 'admin', 'green_champion'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Valid role is required'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: {
        user: user.getPublicProfile()
      }
    });

  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during role update'
    });
  }
});

// @route   PUT /api/users/:id/status
// @desc    Update user status (active/inactive)
// @access  Admin only
router.put('/:id/status', auth, requireAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive must be a boolean'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: {
        user: user.getPublicProfile()
      }
    });

  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during status update'
    });
  }
});

// @route   GET /api/users/leaderboard
// @desc    Get user leaderboard
// @access  Public (with auth)
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const { limit = 10, period = 'all' } = req.query;

    let dateFilter = {};
    if (period === 'week') {
      dateFilter = {
        'stats.lastActivity': {
          $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      };
    } else if (period === 'month') {
      dateFilter = {
        'stats.lastActivity': {
          $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        }
      };
    }

    const leaderboard = await User.find({
      isActive: true,
      ...dateFilter
    })
    .select('name rewardPoints level stats.totalScans stats.correctSegregations')
    .sort({ rewardPoints: -1 })
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        leaderboard,
        period
      }
    });

  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching leaderboard'
    });
  }
});

// @route   GET /api/users/statistics
// @desc    Get user statistics
// @access  Admin only
router.get('/statistics', auth, requireAdmin, async (req, res) => {
  try {
    const stats = await User.aggregate([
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

    const roleStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          totalPoints: { $sum: '$rewardPoints' }
        }
      }
    ]);

    const levelStats = await User.aggregate([
      {
        $group: {
          _id: '$level',
          count: { $sum: 1 }
        }
      }
    ]);

    const result = stats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      totalPoints: 0,
      totalScans: 0,
      totalReports: 0
    };

    res.json({
      success: true,
      data: {
        overall: result,
        byRole: roleStats,
        byLevel: levelStats
      }
    });

  } catch (error) {
    console.error('Get user statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user statistics'
    });
  }
});

module.exports = router;
