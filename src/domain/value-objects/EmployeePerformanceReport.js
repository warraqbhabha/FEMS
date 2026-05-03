/**
 * Domain Value Object: EmployeePerformanceReport
 * 
 * A pure JavaScript data structure representing an employee's historical
 * performance metrics.
 */
class EmployeePerformanceReport {
  constructor({
    employeeId,
    attendancePercentage = 0,
    taskCompletionRate = 0
  }) {
    this.employeeId = employeeId;
    this.attendancePercentage = attendancePercentage;
    this.taskCompletionRate = taskCompletionRate;
  }
}

module.exports = EmployeePerformanceReport;
