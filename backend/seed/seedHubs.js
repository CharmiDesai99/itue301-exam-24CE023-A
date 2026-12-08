require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const defaultHubs = [
  {
    name: 'Anand Central Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
  {
    name: 'Ahmedabad West Hub',
    city: 'Ahmedabad',
    pincode: '380015',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390007',
    isOperational: true,
  },
  {
    name: 'Surat South Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
];

const seedHubs = async ({ closeConnection = false } = {}) => {
  await connectDB();
  const existingCount = await Hub.countDocuments();
  if (existingCount === 0) {
    const created = await Hub.insertMany(defaultHubs);
    console.log(`Seeded ${created.length} hubs (including 1 non-operational hub).`);
  } else {
    console.log(`Hubs collection already has ${existingCount} records. Skipping seed.`);
  }
  if (closeConnection) {
    await mongoose.connection.close();
  }
};

if (require.main === module) {
  seedHubs({ closeConnection: true })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = seedHubs;
