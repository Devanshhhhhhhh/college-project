const express = require('express');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const Joi = require('joi');

const router = express.Router();

// Training modules data (in a real app, this would come from a database)
const trainingModules = [
  {
    id: 1,
    title: 'Introduction to Waste Segregation',
    description: 'Learn the basics of waste segregation and its importance',
    duration: 15,
    content: [
      {
        type: 'video',
        title: 'Why Waste Segregation Matters',
        url: 'https://example.com/video1.mp4',
        duration: 5
      },
      {
        type: 'text',
        title: 'Types of Waste',
        content: 'There are three main types of waste: Dry, Wet, and Hazardous...'
      },
      {
        type: 'quiz',
        title: 'Waste Types Quiz',
        questions: [
          {
            question: 'Which of the following is dry waste?',
            options: ['Food scraps', 'Plastic bottles', 'Used batteries', 'Vegetable peels'],
            correctAnswer: 1
          },
          {
            question: 'What color bin is used for wet waste?',
            options: ['Blue', 'Green', 'Red', 'Yellow'],
            correctAnswer: 1
          }
        ]
      }
    ]
  },
  {
    id: 2,
    title: 'Proper Segregation Techniques',
    description: 'Master the techniques for proper waste segregation',
    duration: 20,
    content: [
      {
        type: 'video',
        title: 'Segregation Best Practices',
        url: 'https://example.com/video2.mp4',
        duration: 8
      },
      {
        type: 'interactive',
        title: 'Segregation Simulator',
        url: 'https://example.com/simulator'
      },
      {
        type: 'quiz',
        title: 'Segregation Quiz',
        questions: [
          {
            question: 'How should you dispose of broken glass?',
            options: ['Dry waste bin', 'Wet waste bin', 'Hazardous waste bin', 'Regular trash'],
            correctAnswer: 2
          }
        ]
      }
    ]
  },
  {
    id: 3,
    title: 'QR Code System Training',
    description: 'Learn how to use the QR code system for waste tracking',
    duration: 10,
    content: [
      {
        type: 'video',
        title: 'QR Code Scanning Guide',
        url: 'https://example.com/video3.mp4',
        duration: 3
      },
      {
        type: 'text',
        title: 'QR Code Benefits',
        content: 'QR codes help track waste collection and ensure proper segregation...'
      },
      {
        type: 'quiz',
        title: 'QR System Quiz',
        questions: [
          {
            question: 'What happens when you scan a QR code?',
            options: ['Nothing', 'Points are awarded', 'Waste is tracked', 'All of the above'],
            correctAnswer: 3
          }
        ]
      }
    ]
  }
];

// Validation schemas
const startTrainingSchema = Joi.object({
  moduleId: Joi.number().integer().min(1).required()
});

const submitQuizSchema = Joi.object({
  moduleId: Joi.number().integer().min(1).required(),
  answers: Joi.array().items(Joi.number().integer().min(0)).required()
});

// @route   GET /api/training/modules
// @desc    Get all training modules
// @access  Private
router.get('/modules', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Add completion status to modules
    const modulesWithStatus = trainingModules.map(module => ({
      ...module,
      isCompleted: user.trainingStatus.completed,
      completedAt: user.trainingStatus.completedAt,
      score: user.trainingStatus.score
    }));

    res.json({
      success: true,
      data: {
        modules: modulesWithStatus,
        userProgress: {
          completed: user.trainingStatus.completed,
          score: user.trainingStatus.score,
          certificateId: user.trainingStatus.certificateId
        }
      }
    });

  } catch (error) {
    console.error('Get training modules error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching training modules'
    });
  }
});

// @route   GET /api/training/modules/:id
// @desc    Get specific training module
// @access  Private
router.get('/modules/:id', auth, async (req, res) => {
  try {
    const moduleId = parseInt(req.params.id);
    const module = trainingModules.find(m => m.id === moduleId);

    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Training module not found'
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
        module: {
          ...module,
          isCompleted: user.trainingStatus.completed,
          userScore: user.trainingStatus.score
        }
      }
    });

  } catch (error) {
    console.error('Get training module error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching training module'
    });
  }
});

// @route   POST /api/training/start
// @desc    Start a training module
// @access  Private
router.post('/start', auth, async (req, res) => {
  try {
    // Validate input
    const { error, value } = startTrainingSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => detail.message)
      });
    }

    const { moduleId } = value;

    const module = trainingModules.find(m => m.id === moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Training module not found'
      });
    }

    res.json({
      success: true,
      message: 'Training module started',
      data: {
        module,
        startedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Start training error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while starting training'
    });
  }
});

// @route   POST /api/training/submit-quiz
// @desc    Submit quiz answers and get results
// @access  Private
router.post('/submit-quiz', auth, async (req, res) => {
  try {
    // Validate input
    const { error, value } = submitQuizSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => detail.message)
      });
    }

    const { moduleId, answers } = value;

    const module = trainingModules.find(m => m.id === moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Training module not found'
      });
    }

    // Calculate score
    let correctAnswers = 0;
    const quizContent = module.content.find(c => c.type === 'quiz');
    
    if (quizContent && quizContent.questions) {
      quizContent.questions.forEach((question, index) => {
        if (answers[index] === question.correctAnswer) {
          correctAnswers++;
        }
      });
    }

    const score = Math.round((correctAnswers / quizContent.questions.length) * 100);
    const passed = score >= 70;

    // Update user training status if this is the final module
    const user = await User.findById(req.user.userId);
    if (user && moduleId === trainingModules.length) {
      if (passed) {
        user.trainingStatus.completed = true;
        user.trainingStatus.completedAt = new Date();
        user.trainingStatus.score = score;
        user.trainingStatus.certificateId = `CERT_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        
        // Award points for completing training
        await user.addRewardPoints(50);
        
        await user.save();
      }
    }

    res.json({
      success: true,
      message: passed ? 'Quiz passed!' : 'Quiz failed. Please try again.',
      data: {
        score,
        passed,
        correctAnswers,
        totalQuestions: quizContent ? quizContent.questions.length : 0,
        certificateId: passed && moduleId === trainingModules.length ? user.trainingStatus.certificateId : null
      }
    });

  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting quiz'
    });
  }
});

// @route   GET /api/training/certificate/:id
// @desc    Get training certificate
// @access  Private
router.get('/certificate/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.trainingStatus.completed || user.trainingStatus.certificateId !== id) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    // Generate certificate data
    const certificate = {
      certificateId: user.trainingStatus.certificateId,
      userName: user.name,
      completionDate: user.trainingStatus.completedAt,
      score: user.trainingStatus.score,
      issuedBy: 'SWEEP - Smart Waste Management',
      validUntil: new Date(user.trainingStatus.completedAt.getTime() + 365 * 24 * 60 * 60 * 1000) // 1 year validity
    };

    res.json({
      success: true,
      data: {
        certificate
      }
    });

  } catch (error) {
    console.error('Get certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching certificate'
    });
  }
});

// @route   GET /api/training/progress
// @desc    Get user training progress
// @access  Private
router.get('/progress', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const progress = {
      completed: user.trainingStatus.completed,
      score: user.trainingStatus.score,
      certificateId: user.trainingStatus.certificateId,
      completedAt: user.trainingStatus.completedAt,
      totalModules: trainingModules.length,
      modulesCompleted: user.trainingStatus.completed ? trainingModules.length : 0
    };

    res.json({
      success: true,
      data: {
        progress
      }
    });

  } catch (error) {
    console.error('Get training progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching training progress'
    });
  }
});

// @route   POST /api/training/reset
// @desc    Reset user training progress (admin only)
// @access  Admin only
router.post('/reset', auth, async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Reset training status
    user.trainingStatus.completed = false;
    user.trainingStatus.completedAt = null;
    user.trainingStatus.certificateId = null;
    user.trainingStatus.score = 0;

    await user.save();

    res.json({
      success: true,
      message: 'Training progress reset successfully',
      data: {
        user: user.getPublicProfile()
      }
    });

  } catch (error) {
    console.error('Reset training error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while resetting training'
    });
  }
});

module.exports = router;
