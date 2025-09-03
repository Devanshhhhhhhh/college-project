const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const qrBinSchema = new mongoose.Schema({
  // QR Code Information
  qrCode: {
    type: String,
    required: true,
    unique: true
  },
  qrImageUrl: {
    type: String,
    required: true
  },
  
  // Bin Information
  binType: {
    type: String,
    enum: ['dry', 'wet', 'hazardous'],
    required: true
  },
  binSize: {
    type: String,
    enum: ['small', 'medium', 'large'],
    default: 'medium'
  },
  binColor: {
    type: String,
    required: true
  },
  binNumber: {
    type: String,
    required: true,
    unique: true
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
    ward: String
  },
  
  // Assignment Information
  assignedTo: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Status Information
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'replaced'],
    default: 'active'
  },
  isInstalled: {
    type: Boolean,
    default: false
  },
  installationDate: Date,
  
  // Collection Information
  collectionSchedule: {
    frequency: {
      type: String,
      enum: ['daily', 'alternate_days', 'weekly', 'biweekly'],
      default: 'daily'
    },
    preferredTime: {
      type: String,
      default: '09:00'
    },
    lastCollection: Date,
    nextCollection: Date
  },
  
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
    incorrectSegregations: {
      type: Number,
      default: 0
    },
    totalWasteCollected: {
      type: Number,
      default: 0
    },
    lastScan: Date
  },
  
  // Maintenance Information
  maintenance: {
    lastMaintenance: Date,
    nextMaintenance: Date,
    maintenanceHistory: [{
      date: Date,
      description: String,
      performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      cost: Number
    }]
  },
  
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notes: String,
  tags: [String]
}, {
  timestamps: true
});

// Indexes for better query performance
qrBinSchema.index({ qrCode: 1 });
qrBinSchema.index({ binNumber: 1 });
qrBinSchema.index({ 'location.coordinates': '2dsphere' });
qrBinSchema.index({ binType: 1 });
qrBinSchema.index({ status: 1 });
qrBinSchema.index({ 'assignedTo.userId': 1 });

// Virtual for full address
qrBinSchema.virtual('fullAddress').get(function() {
  return `${this.location.address.street}, ${this.location.address.city}, ${this.location.address.state} - ${this.location.address.pincode}`;
});

// Virtual for compliance rate
qrBinSchema.virtual('complianceRate').get(function() {
  if (this.stats.totalScans === 0) return 0;
  return Math.round((this.stats.correctSegregations / this.stats.totalScans) * 100);
});

// Method to record a scan
qrBinSchema.methods.recordScan = function(isCorrectSegregation, wasteAmount = 0) {
  this.stats.totalScans += 1;
  this.stats.lastScan = new Date();
  
  if (isCorrectSegregation) {
    this.stats.correctSegregations += 1;
  } else {
    this.stats.incorrectSegregations += 1;
  }
  
  this.stats.totalWasteCollected += wasteAmount;
  
  return this.save();
};

// Method to update collection schedule
qrBinSchema.methods.updateCollectionSchedule = function(frequency, preferredTime) {
  this.collectionSchedule.frequency = frequency;
  this.collectionSchedule.preferredTime = preferredTime;
  
  // Calculate next collection date
  const today = new Date();
  let nextCollection = new Date(today);
  
  switch (frequency) {
    case 'daily':
      nextCollection.setDate(today.getDate() + 1);
      break;
    case 'alternate_days':
      nextCollection.setDate(today.getDate() + 2);
      break;
    case 'weekly':
      nextCollection.setDate(today.getDate() + 7);
      break;
    case 'biweekly':
      nextCollection.setDate(today.getDate() + 14);
      break;
  }
  
  this.collectionSchedule.nextCollection = nextCollection;
  return this.save();
};

// Method to assign to user
qrBinSchema.methods.assignToUser = function(userId, assignedBy) {
  this.assignedTo.userId = userId;
  this.assignedTo.assignedAt = new Date();
  this.assignedTo.assignedBy = assignedBy;
  this.isInstalled = true;
  this.installationDate = new Date();
  
  return this.save();
};

// Method to get bin summary
qrBinSchema.methods.getSummary = function() {
  return {
    binId: this._id,
    binNumber: this.binNumber,
    binType: this.binType,
    location: this.fullAddress,
    status: this.status,
    complianceRate: this.complianceRate,
    totalScans: this.stats.totalScans,
    lastScan: this.stats.lastScan,
    nextCollection: this.collectionSchedule.nextCollection
  };
};

// Static method to generate bin number
qrBinSchema.statics.generateBinNumber = function(binType, area) {
  const timestamp = Date.now().toString().slice(-6);
  const typeCode = binType.charAt(0).toUpperCase();
  const areaCode = area ? area.substring(0, 3).toUpperCase() : 'GEN';
  return `${typeCode}${areaCode}${timestamp}`;
};

// Static method to find bins by location
qrBinSchema.statics.findNearbyBins = function(coordinates, maxDistance = 5000) {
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
    status: 'active'
  });
};

// Add pagination plugin
qrBinSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('QRBin', qrBinSchema);
