const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Import routes
const userRoutes = require('./src/adapters/driving/http/userRoutes');
const taskRoutes = require('./src/adapters/driving/http/taskRoutes');
const attendanceRoutes = require('./src/adapters/driving/http/attendanceRoutes');
const reportRoutes = require('./src/adapters/driving/http/reportRoutes');
const announcementRoutes = require('./src/adapters/driving/http/announcementRoutes');

// Simple auth middleware mock for the sake of the demonstration
// In reality, this would extract the JWT and populate req.user
const jwt = require('jsonwebtoken');
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
    req.user = payload;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const app = express();
app.use(express.json());
app.use(cors());

// Mount routes
app.use('/api/users', userRoutes);
app.use('/api/tasks', authMiddleware, taskRoutes);
app.use('/api/attendance', authMiddleware, attendanceRoutes);
app.use('/api/reports', authMiddleware, reportRoutes);
app.use('/api/announcements', authMiddleware, announcementRoutes);

const startServer = async () => {
  // Connect to persistent MongoDB
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fems';
  await mongoose.connect(uri);
  console.log(`Connected to MongoDB at ${uri}`);

  // Seed Data only if the database is completely empty
  const User = mongoose.model('User');
  const userCount = await User.countDocuments();
  
  if (userCount === 0) {
    console.log('Database empty, seeding default users...');
    const BcryptPasswordManager = require('./src/adapters/driven/security/BcryptPasswordManager');
    const passwordManager = new BcryptPasswordManager();
    const passwordHash = await passwordManager.hash('password123');

    await User.create([
      { name: 'Boss Man', role: 'Owner', phoneNumber: '111', passwordHash, assignedLocation: 'All' },
      { name: 'Dera Manager', role: 'Manager', phoneNumber: '222', passwordHash, assignedLocation: 'Dera Haqbahu' },
      { name: 'Khuh Manager', role: 'Manager', phoneNumber: '333', passwordHash, assignedLocation: 'Khuh Khan Muhammad' },
      { name: 'Worker John', role: 'Employee', phoneNumber: '444', passwordHash, assignedLocation: 'Dera Haqbahu' },
      { name: 'Worker Jane', role: 'Employee', phoneNumber: '555', passwordHash, assignedLocation: 'Khuh Khan Muhammad' }
    ]);
    console.log('Seeded Users: 111 (Owner), 222 (Dera Manager), 333 (Khuh Manager), 444, 555 (Employees)');

    console.log('Auto-seeding historical data...');
    const { seedHistorical } = require('./scripts/seedHistoricalData');
    await seedHistorical({ connect: false, disconnect: false, exit: false });
    console.log('Historical data ready.');
  } else {
    console.log(`Found ${userCount} existing users. Skipping seed.`);
  }

  // Start Express
  app.listen(3000, () => {
    console.log('Backend server running on http://localhost:3000');
  });
};

startServer().catch(console.dir);
