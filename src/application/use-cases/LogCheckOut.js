/**
 * Use Case: LogCheckOut
 * 
 * Orchestrates updating an existing attendance record with a check-out time.
 */
class LogCheckOut {
  /**
   * @param {import('../../ports/IAttendanceRepository')} attendanceRepository 
   */
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  /**
   * Executes the use case.
   * @param {string} employeeId 
   * @param {string} managerRole 
   * @param {string} callerId 
   * @param {string} date (Optional) YYYY-MM-DD, defaults to today
   * @returns {Promise<import('../../domain/AttendanceRecord')>}
   */
  async execute(employeeId, managerRole, callerId, date = null) {
    // 1. Validate permissions
    if (managerRole === 'Employee' && employeeId !== callerId) {
      throw new Error('Employees can only check themselves out.');
    } else if (managerRole !== 'Manager' && managerRole !== 'Owner' && managerRole !== 'Employee') {
      throw new Error('Unauthorized role to log check-outs.');
    }

    const dateToSearch = date || new Date().toISOString().split('T')[0];

    // 2. Retrieve the record
    const record = await this.attendanceRepository.findByEmployeeAndDate(employeeId, dateToSearch);
    if (!record) {
      throw new Error(`No attendance record found for employee on ${dateToSearch}.`);
    }

    // 3. Update state using domain method
    record.recordCheckOut(new Date());

    // 4. Persist
    return await this.attendanceRepository.save(record);
  }
}

module.exports = LogCheckOut;
