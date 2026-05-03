const express = require('express');
const AttendanceController = require('./AttendanceController');
const AttendanceRepository = require('../../driven/db/AttendanceRepository');
const UserRepository = require('../../driven/db/UserRepository');

const router = express.Router();

const attendanceRepository = new AttendanceRepository();
const userRepository = new UserRepository();
const attendanceController = new AttendanceController(attendanceRepository, userRepository);

// Note: Ensure your authentication middleware is mounted before these routes
// router.use(authMiddleware);

router.post('/check-in', (req, res) => attendanceController.checkIn(req, res));
router.patch('/:employeeId/check-out', (req, res) => attendanceController.checkOut(req, res));
router.get('/site', (req, res) => attendanceController.getSiteAttendance(req, res));
router.get('/me/today', (req, res) => attendanceController.getMyToday(req, res));
router.get('/me/history', (req, res) => attendanceController.getMyHistory(req, res));
router.get('/employee/:id/history', (req, res) => attendanceController.getEmployeeHistory(req, res));

module.exports = router;
