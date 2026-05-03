const GenerateOwnerDashboard = require('../../../application/use-cases/GenerateOwnerDashboard');
const GenerateManagerDashboard = require('../../../application/use-cases/GenerateManagerDashboard');
const GetEmployeePerformance = require('../../../application/use-cases/GetEmployeePerformance');
const GetLeaderboard = require('../../../application/use-cases/GetLeaderboard');
const GetTaskBreakdown = require('../../../application/use-cases/GetTaskBreakdown');
const GetRecentActivity = require('../../../application/use-cases/GetRecentActivity');

/**
 * Driving Adapter: ReportController
 * 
 * Express controller handling report and dashboard HTTP requests.
 */
class ReportController {
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  /**
   * GET /api/reports/dashboard/owner
   * Optional query: ?date=YYYY-MM-DD
   * Reads X-Timezone-Offset header (e.g. "+05:00") to bucket "today" in caller's local time.
   */
  async getOwnerDashboard(req, res) {
    try {
      const date = req.query.date;
      const role = req.user.role;
      const tz = req.headers['x-timezone-offset'] || '+00:00';

      const useCase = new GenerateOwnerDashboard(this.reportRepository);
      const summaries = await useCase.execute(date, role, tz);

      res.status(200).json({ summaries });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * GET /api/reports/dashboard/manager
   * Query: ?location=Dera+Haqbahu&date=YYYY-MM-DD
   */
  async getManagerDashboard(req, res) {
    try {
      const location = req.query.location;
      const date = req.query.date;
      const role = req.user.role;
      const tz = req.headers['x-timezone-offset'] || '+00:00';

      const useCase = new GenerateManagerDashboard(this.reportRepository);
      const summary = await useCase.execute(location, date, role, tz);

      res.status(200).json({ summary });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * GET /api/reports/employee/:id
   * Query: ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  async getEmployeePerformance(req, res) {
    try {
      const employeeId = req.params.id;
      const { startDate, endDate } = req.query;
      const role = req.user.role;
      const requestingUserId = req.user.id;
      const tz = req.headers['x-timezone-offset'] || '+00:00';

      const useCase = new GetEmployeePerformance(this.reportRepository);
      const performance = await useCase.execute(employeeId, startDate, endDate, role, requestingUserId, tz);

      res.status(200).json({ performance });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * GET /api/reports/trends/owner
   * Optional query: ?days=7
   */
  async getOwnerTrends(req, res) {
    try {
      const days = parseInt(req.query.days) || 7;
      const role = req.user.role;
      const tz = req.headers['x-timezone-offset'] || '+00:00';
      const GetTrends = require('../../../application/use-cases/GetTrends');
      const useCase = new GetTrends(this.reportRepository);

      const trends = await useCase.execute(null, role, days, tz);
      res.status(200).json({ trends });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * GET /api/reports/trends/manager
   * Query: ?location=Location&days=7
   */
  async getManagerTrends(req, res) {
    try {
      const location = req.query.location;
      const days = parseInt(req.query.days) || 7;
      const role = req.user.role;
      const tz = req.headers['x-timezone-offset'] || '+00:00';

      const GetTrends = require('../../../application/use-cases/GetTrends');
      const useCase = new GetTrends(this.reportRepository);

      const trends = await useCase.execute(location, role, days, tz);
      res.status(200).json({ trends });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * GET /api/reports/leaderboard
   * Query: ?location=...&days=30&limit=10
   */
  async getLeaderboard(req, res) {
    try {
      const location = req.query.location;
      const days = parseInt(req.query.days) || 30;
      const limit = parseInt(req.query.limit) || 10;
      const role = req.user.role;
      const callerLocation = req.user.assignedLocation;
      const tz = req.headers['x-timezone-offset'] || '+00:00';

      const useCase = new GetLeaderboard(this.reportRepository);
      const leaderboard = await useCase.execute(location, days, limit, role, callerLocation, tz);

      res.status(200).json({ leaderboard });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * GET /api/reports/task-breakdown
   * Query: ?location=...&days=30
   */
  async getTaskBreakdown(req, res) {
    try {
      const location = req.query.location;
      const days = parseInt(req.query.days) || 30;
      const role = req.user.role;
      const callerLocation = req.user.assignedLocation;
      const tz = req.headers['x-timezone-offset'] || '+00:00';

      const useCase = new GetTaskBreakdown(this.reportRepository);
      const breakdown = await useCase.execute(location, days, role, callerLocation, tz);

      res.status(200).json({ breakdown });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * GET /api/reports/activity
   * Query: ?location=...&limit=20
   */
  async getActivity(req, res) {
    try {
      const location = req.query.location;
      const limit = parseInt(req.query.limit) || 20;
      const role = req.user.role;
      const callerLocation = req.user.assignedLocation;

      const useCase = new GetRecentActivity(this.reportRepository);
      const activity = await useCase.execute(location, limit, role, callerLocation);

      res.status(200).json({ activity });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }
}

module.exports = ReportController;
