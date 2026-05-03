const express = require('express');
const AnnouncementController = require('./AnnouncementController');
const AnnouncementRepository = require('../../driven/db/AnnouncementRepository');
const UserRepository = require('../../driven/db/UserRepository');

const router = express.Router();

// Instantiate the driven adapters
const announcementRepository = new AnnouncementRepository();
const userRepository = new UserRepository();

// Instantiate the controller with injected adapters
const announcementController = new AnnouncementController(announcementRepository, userRepository);

// Note: Ensure your authentication middleware is mounted before these routes
// router.use(authMiddleware);

router.post('/', (req, res) => announcementController.create(req, res));
router.get('/', (req, res) => announcementController.list(req, res));

module.exports = router;
