const AttendanceRecord = require('../../domain/AttendanceRecord');

/**
 * Use Case: LogCheckIn
 * 
 * Orchestrates creating a new attendance record (checking in an employee).
 */
class LogCheckIn {
  /**
   * @param {import('../../ports/IAttendanceRepository')} attendanceRepository 
   */
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  /**
   * Executes the use case.
   * @param {Object} data 
   * @param {string} managerRole 
   * @returns {Promise<AttendanceRecord>}
   */
  async execute(data, managerRole) {
    // 1. Validate permissions
    // Employees can only check themselves in
    if (managerRole === 'Employee' && data.employeeId !== data.callerId) {
      throw new Error('Employees can only check themselves in.');
    } else if (managerRole !== 'Manager' && managerRole !== 'Owner' && managerRole !== 'Employee') {
      throw new Error('Unauthorized role to log check-ins.');
    }

    const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
    const dateToRecord = data.date || today;

    // 2. Check for existing record
    const existingRecord = await this.attendanceRepository.findByEmployeeAndDate(data.employeeId, dateToRecord);
    if (existingRecord) {
      throw new Error(`Attendance record already exists for employee on ${dateToRecord}.`);
    }

    // 3. Create domain entity
    const record = new AttendanceRecord({
      employeeId: data.employeeId,
      markedBy: data.markedBy, // Manager's ID
      date: dateToRecord,
      status: data.status || 'Present',
      location: data.location,
      checkInTime: new Date()
    });

    // 4. Persist
    return await this.attendanceRepository.save(record);
  }
}

module.exports = LogCheckIn;
