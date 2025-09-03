const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const mongoosePaginate = require('mongoose-paginate-v2');

const userSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  
  // Profile Information
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  profileImage: {
    type: String,
    default: 'default-avatar.png'
  },
  
  // Role and Status
  role: {
    type: String,
    enum: ['citizen', 'collector', 'admin', 'green_champion'],
    default: 'citizen'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  
  // Training and Certification
  trainingStatus: {
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date,
    certificateId: String,
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  },
  
  // Reward System
  rewardPoints: {
    type: Number,
    default: 0,
    min: 0
  },
  totalPointsEarned: {
    type: Number,
    default: 0
  },
  totalPointsRedeemed: {
    type: Number,
    default: 0
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Master'],
    default: 'Beginner'
  },
  
  // QR Bins Assignment
  assignedBins: [{
    binId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QRBin'
    },
    binType: {
      type: String,
      enum: ['dry', 'wet', 'hazardous']
    },
    assignedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Statistics
  stats: {
    totalScans: {
      type: Number,
      default: 0
    },
    correctSegregations: {
      type: Number,
      default: 0
    },
    photosUploaded: {
      type: Number,
      default: 0
    },
    reportsSubmitted: {
      type: Number,
      default: 0
    },
    lastActivity: {
      type: Date,
      default: Date.now
    }
  },
  
  // Preferences
  preferences: {
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      }
    },
    language: {
      type: String,
      default: 'en'
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light'
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ 'address.coordinates': '2dsphere' });
userSchema.index({ role: 1 });
userSchema.index({ rewardPoints: -1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to update reward points
userSchema.methods.addRewardPoints = function(points) {
  this.rewardPoints += points;
  this.totalPointsEarned += points;
  this.updateLevel();
  return this.save();
};

// Method to redeem points
userSchema.methods.redeemPoints = function(points) {
  if (this.rewardPoints < points) {
    throw new Error('Insufficient points');
  }
  this.rewardPoints -= points;
  this.totalPointsRedeemed += points;
  return this.save();
};

// Method to update user level based on points
userSchema.methods.updateLevel = function() {
  if (this.totalPointsEarned >= 1000) {
    this.level = 'Master';
  } else if (this.totalPointsEarned >= 500) {
    this.level = 'Expert';
  } else if (this.totalPointsEarned >= 200) {
    this.level = 'Advanced';
  } else if (this.totalPointsEarned >= 50) {
    this.level = 'Intermediate';
  } else {
    this.level = 'Beginner';
  }
};

// Virtual for full address
userSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} - ${this.address.pincode}`;
});

// Method to get public profile (without sensitive data)
userSchema.methods.getPublicProfile = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.__v;
  return userObject;
};

// Add pagination plugin
userSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('User', userSchema);
