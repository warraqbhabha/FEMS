const express = require('express');
const ReportController = require('./ReportController');
const ReportRepository = require('../../driven/db/ReportRepository');

const router = express.Router();

const reportRepository = new ReportRepository();
const reportController = new ReportController(reportRepository);

// Note: Ensure your JWT authentication middleware is mounted before these routes
// router.use(authMiddleware);

router.get('/dashboard/owner', (req, res) => reportController.getOwnerDashboard(req, res));
router.get('/dashboard/manager', (req, res) => reportController.getManagerDashboard(req, res));
router.get('/employee/:id', (req, res) => reportController.getEmployeePerformance(req, res));

// Trend routes
router.get('/trends/owner', (req, res) => reportController.getOwnerTrends(req, res));
router.get('/trends/manager', (req, res) => reportController.getManagerTrends(req, res));

// Insights routes
router.get('/leaderboard', (req, res) => reportController.getLeaderboard(req, res));
router.get('/task-breakdown', (req, res) => reportController.getTaskBreakdown(req, res));
router.get('/activity', (req, res) => reportController.getActivity(req, res));

module.exports = router;
