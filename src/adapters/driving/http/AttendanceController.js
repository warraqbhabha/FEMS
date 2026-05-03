const LogCheckIn = require('../../../application/use-cases/LogCheckIn');
const LogCheckOut = require('../../../application/use-cases/LogCheckOut');
const GetDailySiteAttendance = require('../../../application/use-cases/GetDailySiteAttendance');
const GetMyAttendanceToday = require('../../../application/use-cases/GetMyAttendanceToday');
const GetMyAttendanceHistory = require('../../../application/use-cases/GetMyAttendanceHistory');
const GetEmployeeAttendanceHistory = require('../../../application/use-cases/GetEmployeeAttendanceHistory');

/**
 * Driving Adapter: AttendanceController
 */
class AttendanceController {
  constructor(attendanceRepository, userRepository) {
    this.attendanceRepository = attendanceRepository;
    this.userRepository = userRepository;
  }

  /**
   * POST /api/attendance/check-in
   */
  async checkIn(req, res) {
    try {
      const managerRole = req.user.role;
      const data = {
        ...req.body,
        markedBy: req.user.id,
        callerId: req.user.id
      };

      const useCase = new LogCheckIn(this.attendanceRepository);
      const record = await useCase.execute(data, managerRole);
      
      res.status(201).json({
        message: 'Check-in logged successfully',
        record
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * PATCH /api/attendance/:employeeId/check-out
   * (Assuming we pass employeeId in params to check them out for today)
   */
  async checkOut(req, res) {
    try {
      const { employeeId } = req.params;
      const managerRole = req.user.role;
      const callerId = req.user.id;

      const useCase = new LogCheckOut(this.attendanceRepository);
      const updatedRecord = await useCase.execute(employeeId, managerRole, callerId);
      
      res.status(200).json({
        message: 'Check-out logged successfully',
        record: updatedRecord
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * GET /api/attendance/site
   * Query params: ?location=Dera+Haqbahu&date=YYYY-MM-DD
   */
  async getSiteAttendance(req, res) {
    try {
      const { location, date } = req.query;
      const requesterRole = req.user.role;

      const useCase = new GetDailySiteAttendance(this.attendanceRepository);
      const records = await useCase.execute(location, date, requesterRole);

      res.status(200).json({
        records
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * GET /api/attendance/me/today
   */
  async getMyToday(req, res) {
    try {
      const callerId = req.user.id;
      const useCase = new GetMyAttendanceToday(this.attendanceRepository);
      const record = await useCase.execute(callerId);
      res.status(200).json({ record });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * GET /api/attendance/me/history?days=30
   */
  async getMyHistory(req, res) {
    try {
      const callerId = req.user.id;
      const days = parseInt(req.query.days) || 30;
      const useCase = new GetMyAttendanceHistory(this.attendanceRepository);
      const records = await useCase.execute(callerId, days);
      res.status(200).json({ records });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * GET /api/attendance/employee/:id/history?days=30
   */
  async getEmployeeHistory(req, res) {
    try {
      const employeeId = req.params.id;
      const days = parseInt(req.query.days) || 30;
      const callerRole = req.user.role;
      const callerLocation = req.user.assignedLocation;

      const useCase = new GetEmployeeAttendanceHistory(this.attendanceRepository, this.userRepository);
      const records = await useCase.execute(employeeId, days, callerRole, callerLocation);
      res.status(200).json({ records });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }
}

module.exports = AttendanceController;
