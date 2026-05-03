const express = require('express');
const UserController = require('./UserController');
const UserRepository = require('../../driven/db/UserRepository');
const BcryptPasswordManager = require('../../driven/security/BcryptPasswordManager');
const JwtTokenManager = require('../../driven/security/JwtTokenManager');

const router = express.Router();

// Instantiate the driven adapters
const userRepository = new UserRepository();
const passwordManager = new BcryptPasswordManager();
const tokenManager = new JwtTokenManager();

// Instantiate the controller with injected adapters
const userController = new UserController(userRepository, passwordManager, tokenManager);

// Define the routes
router.post('/register', (req, res) => userController.register(req, res));
router.post('/login', (req, res) => userController.login(req, res));

// Protect this route manually since the main app.js mount doesn't protect /users
const authMiddleware = (req, res, next) => {
  const jwt = require('jsonwebtoken');
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET || 'default_secret');
    next();
  } catch (err) { res.status(401).json({ error: 'Invalid token' }); }
};

router.get('/employees', authMiddleware, (req, res) => userController.getEmployees(req, res));
router.get('/me', authMiddleware, (req, res) => userController.getMe(req, res));
router.patch('/password', authMiddleware, (req, res) => userController.changePassword(req, res));

module.exports = router;
