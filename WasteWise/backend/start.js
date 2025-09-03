const mongoose = require('mongoose');
const User = require('./models/User');
const QRBin = require('./models/QRBin');
const QRCode = require('qrcode');
require('dotenv').config();

async function initializeDatabase() {
  try {
    console.log('🔄 Initializing SWEEP database...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sweep', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connected to MongoDB');
    
    // Check if admin user exists
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (!adminExists) {
      console.log('👤 Creating admin user...');
      
      // Create admin user
      const adminUser = new User({
        name: 'SWEEP Admin',
        email: 'admin@sweep.com',
        phone: '9876543210',
        password: 'admin123',
        role: 'admin',
        isActive: true,
        isVerified: true,
        address: {
          street: 'Admin Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001'
        }
      });
      
      await adminUser.save();
      console.log('✅ Admin user created');
    } else {
      console.log('ℹ️ Admin user already exists');
    }
    
    // Check if sample bins exist
    const binCount = await QRBin.countDocuments();
    
    if (binCount === 0) {
      console.log('🗑️ Creating sample QR bins...');
      
      // Create sample bins for each type
      const binTypes = ['dry', 'wet', 'hazardous'];
      const binColors = ['#2196F3', '#4CAF50', '#F44336'];
      
      for (let i = 0; i < 9; i++) {
        const binType = binTypes[i % 3];
        const qrCode = `SWEEP_${binType.toUpperCase()}_SAMPLE_${i + 1}`;
        
        // Generate QR code image
        const qrImageUrl = await QRCode.toDataURL(qrCode, {
          width: 300,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        
        const bin = new QRBin({
          qrCode,
          qrImageUrl,
          binType,
          binSize: 'medium',
          binColor: binColors[i % 3],
          binNumber: QRBin.generateBinNumber(binType, 'SAMPLE'),
          location: {
            address: {
              street: `Sample Street ${i + 1}`,
              city: 'Mumbai',
              state: 'Maharashtra',
              pincode: '400001'
            },
            coordinates: {
              latitude: 19.0760 + (Math.random() - 0.5) * 0.01,
              longitude: 72.8777 + (Math.random() - 0.5) * 0.01
            },
            area: 'Sample Area',
            ward: 'Ward 1'
          },
          createdBy: adminExists ? adminExists._id : (await User.findOne({ role: 'admin' }))._id
        });
        
        await bin.save();
      }
      
      console.log('✅ Sample QR bins created');
    } else {
      console.log(`ℹ️ ${binCount} bins already exist`);
    }
    
    // Create sample citizen user
    const citizenExists = await User.findOne({ role: 'citizen' });
    
    if (!citizenExists) {
      console.log('👤 Creating sample citizen user...');
      
      const citizenUser = new User({
        name: 'John Citizen',
        email: 'citizen@sweep.com',
        phone: '9876543211',
        password: 'citizen123',
        role: 'citizen',
        isActive: true,
        isVerified: true,
        address: {
          street: 'Citizen Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400002'
        }
      });
      
      await citizenUser.save();
      console.log('✅ Sample citizen user created');
    } else {
      console.log('ℹ️ Sample citizen user already exists');
    }
    
    // Create sample collector user
    const collectorExists = await User.findOne({ role: 'collector' });
    
    if (!collectorExists) {
      console.log('👤 Creating sample collector user...');
      
      const collectorUser = new User({
        name: 'Mike Collector',
        email: 'collector@sweep.com',
        phone: '9876543212',
        password: 'collector123',
        role: 'collector',
        isActive: true,
        isVerified: true,
        address: {
          street: 'Collector Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400003'
        }
      });
      
      await collectorUser.save();
      console.log('✅ Sample collector user created');
    } else {
      console.log('ℹ️ Sample collector user already exists');
    }
    
    console.log('\n🎉 Database initialization completed!');
    console.log('\n📋 Sample Users:');
    console.log('   Admin: admin@sweep.com / admin123');
    console.log('   Citizen: citizen@sweep.com / citizen123');
    console.log('   Collector: collector@sweep.com / collector123');
    console.log('\n🚀 You can now start the server with: npm run dev');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

// Run initialization
initializeDatabase();
