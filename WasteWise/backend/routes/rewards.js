const express = require('express');
const User = require('../models/User');
const { auth, requireAdmin } = require('../middleware/auth');
const Joi = require('joi');

const router = express.Router();

// Reward items data (in a real app, this would come from a database)
const rewardItems = [
  {
    id: 1,
    name: 'Compost Kit',
    description: 'Complete home composting kit with instructions',
    points: 100,
    category: 'eco_products',
    image: '/images/rewards/compost-kit.jpg',
    stock: 50,
    available: true
  },
  {
    id: 2,
    name: 'Reusable Water Bottle',
    description: 'Eco-friendly stainless steel water bottle',
    points: 50,
    category: 'eco_products',
    image: '/images/rewards/water-bottle.jpg',
    stock: 100,
    available: true
  },
  {
    id: 3,
    name: 'Shopping Bag',
    description: 'Reusable cloth shopping bag',
    points: 30,
    category: 'eco_products',
    image: '/images/rewards/shopping-bag.jpg',
    stock: 200,
    available: true
  },
  {
    id: 4,
    name: 'Garden Seeds Pack',
    description: 'Organic vegetable seeds for home gardening',
    points: 75,
    category: 'eco_products',
    image: '/images/rewards/seeds.jpg',
    stock: 80,
    available: true
  },
  {
    id: 5,
    name: 'Discount Coupon',
    description: '20% off at local eco-friendly stores',
    points: 25,
    category: 'discounts',
    image: '/images/rewards/coupon.jpg',
    stock: 1000,
    available: true
  }
];

// Validation schemas
const redeemItemSchema = Joi.object({
  itemId: Joi.number().integer().min(1).required(),
  quantity: Joi.number().integer().min(1).max(5).default(1)
});

// @route   GET /api/rewards/items
// @desc    Get all reward items
// @access  Private
router.get('/items', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        items: rewardItems,
        userPoints: user.rewardPoints,
        userLevel: user.level
      }
    });

  } catch (error) {
    console.error('Get reward items error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reward items'
    });
  }
});

// @route   GET /api/rewards/items/:id
// @desc    Get specific reward item
// @access  Private
router.get('/items/:id', auth, async (req, res) => {
  try {
    const itemId = parseInt(req.params.id);
    const item = rewardItems.find(i => i.id === itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Reward item not found'
      });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        item: {
          ...item,
          canAfford: user.rewardPoints >= item.points,
          userPoints: user.rewardPoints
        }
      }
    });

  } catch (error) {
    console.error('Get reward item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reward item'
    });
  }
});

// @route   POST /api/rewards/redeem
// @desc    Redeem reward item
// @access  Private
router.post('/redeem', auth, async (req, res) => {
  try {
    // Validate input
    const { error, value } = redeemItemSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => detail.message)
      });
    }

    const { itemId, quantity } = value;

    const item = rewardItems.find(i => i.id === itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Reward item not found'
      });
    }

    if (!item.available) {
      return res.status(400).json({
        success: false,
        message: 'Item is not available'
      });
    }

    if (item.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock'
      });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const totalPoints = item.points * quantity;

    if (user.rewardPoints < totalPoints) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient points'
      });
    }

    // Redeem points
    await user.redeemPoints(totalPoints);

    // Update item stock
    item.stock -= quantity;

    // Generate redemption code
    const redemptionCode = `REDEEM_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    res.json({
      success: true,
      message: 'Item redeemed successfully',
      data: {
        item: {
          ...item,
          quantity,
          totalPoints,
          redemptionCode,
          redeemedAt: new Date()
        },
        userPoints: user.rewardPoints
      }
    });

  } catch (error) {
    console.error('Redeem item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during redemption'
    });
  }
});

// @route   GET /api/rewards/points
// @desc    Get user reward points and history
// @access  Private
router.get('/points', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const pointsInfo = {
      currentPoints: user.rewardPoints,
      totalEarned: user.totalPointsEarned,
      totalRedeemed: user.totalPointsRedeemed,
      level: user.level,
      nextLevel: getNextLevel(user.totalPointsEarned),
      pointsToNextLevel: getPointsToNextLevel(user.totalPointsEarned)
    };

    res.json({
      success: true,
      data: {
        points: pointsInfo
      }
    });

  } catch (error) {
    console.error('Get points error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching points'
    });
  }
});

// @route   POST /api/rewards/add-points
// @desc    Add points to user (admin only)
// @access  Admin only
router.post('/add-points', auth, requireAdmin, async (req, res) => {
  try {
    const { userId, points, reason } = req.body;

    if (!userId || !points || points <= 0) {
      return res.status(400).json({
        success: false,
        message: 'User ID and positive points are required'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.addRewardPoints(points);

    res.json({
      success: true,
      message: 'Points added successfully',
      data: {
        user: user.getPublicProfile(),
        pointsAdded: points,
        reason
      }
    });

  } catch (error) {
    console.error('Add points error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding points'
    });
  }
});

// @route   GET /api/rewards/leaderboard
// @desc    Get reward points leaderboard
// @access  Private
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
    .select('name rewardPoints level totalPointsEarned stats.totalScans')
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

// @route   GET /api/rewards/achievements
// @desc    Get user achievements
// @access  Private
router.get('/achievements', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const achievements = [
      {
        id: 1,
        name: 'First Steps',
        description: 'Complete your first waste report',
        icon: '🌱',
        unlocked: user.stats.reportsSubmitted > 0,
        unlockedAt: user.stats.reportsSubmitted > 0 ? user.stats.lastActivity : null
      },
      {
        id: 2,
        name: 'Photo Reporter',
        description: 'Upload 10 photos of waste',
        icon: '📸',
        unlocked: user.stats.photosUploaded >= 10,
        unlockedAt: user.stats.photosUploaded >= 10 ? user.stats.lastActivity : null
      },
      {
        id: 3,
        name: 'Segregation Master',
        description: 'Achieve 100% segregation compliance',
        icon: '🏆',
        unlocked: user.stats.totalScans > 0 && user.stats.correctSegregations === user.stats.totalScans,
        unlockedAt: user.stats.totalScans > 0 && user.stats.correctSegregations === user.stats.totalScans ? user.stats.lastActivity : null
      },
      {
        id: 4,
        name: 'Training Complete',
        description: 'Complete waste management training',
        icon: '🎓',
        unlocked: user.trainingStatus.completed,
        unlockedAt: user.trainingStatus.completedAt
      },
      {
        id: 5,
        name: 'Point Collector',
        description: 'Earn 500 points',
        icon: '⭐',
        unlocked: user.totalPointsEarned >= 500,
        unlockedAt: user.totalPointsEarned >= 500 ? user.stats.lastActivity : null
      }
    ];

    const unlockedCount = achievements.filter(a => a.unlocked).length;

    res.json({
      success: true,
      data: {
        achievements,
        unlockedCount,
        totalCount: achievements.length,
        progress: Math.round((unlockedCount / achievements.length) * 100)
      }
    });

  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching achievements'
    });
  }
});

// Helper functions
function getNextLevel(totalPoints) {
  if (totalPoints >= 1000) return 'Master';
  if (totalPoints >= 500) return 'Expert';
  if (totalPoints >= 200) return 'Advanced';
  if (totalPoints >= 50) return 'Intermediate';
  return 'Beginner';
}

function getPointsToNextLevel(totalPoints) {
  if (totalPoints >= 1000) return 0;
  if (totalPoints >= 500) return 1000 - totalPoints;
  if (totalPoints >= 200) return 500 - totalPoints;
  if (totalPoints >= 50) return 200 - totalPoints;
  return 50 - totalPoints;
}

module.exports = router;
