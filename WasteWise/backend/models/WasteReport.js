const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const wasteReportSchema = new mongoose.Schema({
  // Report Information
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  // Reporter Information
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Location Information
  location: {
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    area: String,
    ward: String,
    landmark: String
  },
  
  // Waste Information
  wasteType: {
    type: String,
    enum: ['dry', 'wet', 'hazardous', 'mixed', 'illegal_dumping'],
    required: true
  },
  wasteAmount: {
    type: String,
    enum: ['small', 'medium', 'large', 'bulk'],
    default: 'medium'
  },
  estimatedWeight: {
    type: Number,
    min: 0
  },
  
  // Photos and Media
  photos: [{
    url: {
      type: String,
      required: true
    },
    filename: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    aiAnalysis: {
      wasteType: String,
      confidence: Number,
      labels: [String],
      analyzedAt: Date
    }
  }],
  
  // AI Analysis Results
  aiAnalysis: {
    primaryWasteType: {
      type: String,
      enum: ['dry', 'wet', 'hazardous', 'mixed', 'illegal_dumping'],
      required: true
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    detectedObjects: [{
      name: String,
      confidence: Number,
      boundingBox: {
        x: Number,
        y: Number,
        width: Number,
        height: Number
      }
    }],
    analysisTimestamp: {
      type: Date,
      default: Date.now
    },
    modelVersion: String
  },
  
  // Status and Priority
  status: {
    type: String,
    enum: ['pending', 'verified', 'assigned', 'in_progress', 'resolved', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  // Assignment Information
  assignedTo: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedAt: Date,
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Resolution Information
  resolution: {
    resolvedAt: Date,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolutionNotes: String,
    actionTaken: String,
    cost: Number
  },
  
  // Verification Information
  verification: {
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: Date,
    verificationNotes: String,
    isVerified: {
      type: Boolean,
      default: false
    }
  },
  
  // Reward Information
  rewardPoints: {
    type: Number,
    default: 0
  },
  pointsAwarded: {
    type: Boolean,
    default: false
  },
  pointsAwardedAt: Date,
  
  // Tags and Categories
  tags: [String],
  category: {
    type: String,
    enum: ['household', 'commercial', 'public_space', 'construction', 'medical', 'other'],
    default: 'household'
  },
  
  // Timestamps
  reportedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  // Additional Information
  urgency: {
    type: String,
    enum: ['normal', 'urgent', 'emergency'],
    default: 'normal'
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  contactPreference: {
    type: String,
    enum: ['email', 'phone', 'app_notification'],
    default: 'app_notification'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
wasteReportSchema.index({ reportId: 1 });
wasteReportSchema.index({ reportedBy: 1 });
wasteReportSchema.index({ 'location.coordinates': '2dsphere' });
wasteReportSchema.index({ status: 1 });
wasteReportSchema.index({ wasteType: 1 });
wasteReportSchema.index({ priority: 1 });
wasteReportSchema.index({ reportedAt: -1 });
wasteReportSchema.index({ 'aiAnalysis.primaryWasteType': 1 });

// Virtual for full address
wasteReportSchema.virtual('fullAddress').get(function() {
  return `${this.location.address.street}, ${this.location.address.city}, ${this.location.address.state} - ${this.location.address.pincode}`;
});

// Virtual for time since report
wasteReportSchema.virtual('timeSinceReport').get(function() {
  const now = new Date();
  const diff = now - this.reportedAt;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    return 'Just now';
  }
});

// Method to update AI analysis
wasteReportSchema.methods.updateAIAnalysis = function(analysisData) {
  this.aiAnalysis = {
    ...this.aiAnalysis,
    ...analysisData,
    analysisTimestamp: new Date()
  };
  
  // Update primary waste type if confidence is high enough
  if (analysisData.confidence >= 70) {
    this.wasteType = analysisData.primaryWasteType;
  }
  
  return this.save();
};

// Method to assign to collector/admin
wasteReportSchema.methods.assignToUser = function(userId, assignedBy) {
  this.assignedTo.userId = userId;
  this.assignedTo.assignedAt = new Date();
  this.assignedTo.assignedBy = assignedBy;
  this.status = 'assigned';
  
  return this.save();
};

// Method to resolve report
wasteReportSchema.methods.resolveReport = function(resolvedBy, resolutionNotes, actionTaken, cost = 0) {
  this.resolution.resolvedAt = new Date();
  this.resolution.resolvedBy = resolvedBy;
  this.resolution.resolutionNotes = resolutionNotes;
  this.resolution.actionTaken = actionTaken;
  this.resolution.cost = cost;
  this.status = 'resolved';
  
  return this.save();
};

// Method to verify report
wasteReportSchema.methods.verifyReport = function(verifiedBy, verificationNotes) {
  this.verification.verifiedBy = verifiedBy;
  this.verification.verifiedAt = new Date();
  this.verification.verificationNotes = verificationNotes;
  this.verification.isVerified = true;
  this.status = 'verified';
  
  return this.save();
};

// Method to award points
wasteReportSchema.methods.awardPoints = function(points) {
  this.rewardPoints = points;
  this.pointsAwarded = true;
  this.pointsAwardedAt = new Date();
  
  return this.save();
};

// Static method to generate report ID
wasteReportSchema.statics.generateReportId = function() {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `WR${timestamp}${random}`;
};

// Static method to find reports by location
wasteReportSchema.statics.findNearbyReports = function(coordinates, maxDistance = 5000) {
  return this.find({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [coordinates.longitude, coordinates.latitude]
        },
        $maxDistance: maxDistance
      }
    },
    status: { $in: ['pending', 'verified', 'assigned'] }
  });
};

// Static method to get statistics
wasteReportSchema.statics.getStatistics = async function() {
  const stats = await this.aggregate([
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
  
  return stats[0] || {
    totalReports: 0,
    pendingReports: 0,
    resolvedReports: 0,
    totalPointsAwarded: 0
  };
};

// Add pagination plugin
wasteReportSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('WasteReport', wasteReportSchema);
