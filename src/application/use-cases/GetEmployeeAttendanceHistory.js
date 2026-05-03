/**
 * Use Case: GetEmployeeAttendanceHistory
 *
 * Retrieves recent N days of attendance for any employee. Manager/Owner only.
 */
class GetEmployeeAttendanceHistory {
  /**
   * @param {import('../../ports/IAttendanceRepository')} attendanceRepository
   * @param {import('../../ports/IUserRepository')} userRepository
   */
  constructor(attendanceRepository, userRepository) {
    this.attendanceRepository = attendanceRepository;
    this.userRepository = userRepository;
  }

  /**
   * Executes the use case.
   * @param {string} employeeId
   * @param {number} days
   * @param {string} callerRole
   * @param {string} callerLocation
   * @returns {Promise<import('../../domain/AttendanceRecord')[]>}
   */
  async execute(employeeId, days, callerRole, callerLocation) {
    if (callerRole !== 'Manager' && callerRole !== 'Owner') {
      throw new Error('Unauthorized: Only management can view employee history.');
    }
    if (!employeeId) {
      throw new Error('Employee ID is required.');
    }

    const employee = await this.userRepository.findById(employeeId);
    if (!employee) {
      throw new Error('Employee not found.');
    }

    if (callerRole === 'Manager' && employee.assignedLocation !== callerLocation) {
      throw new Error('Managers can only view history for employees at their assigned location.');
    }

    const today = new Date();
    const startDateObj = new Date();
    startDateObj.setDate(today.getDate() - (days || 30));

    const startDate = startDateObj.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    return await this.attendanceRepository.findHistoryByEmployee(employeeId, startDate, endDate);
  }
}

module.exports = GetEmployeeAttendanceHistory;
