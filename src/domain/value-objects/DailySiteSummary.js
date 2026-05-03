/**
 * Domain Value Object: DailySiteSummary
 * 
 * A pure JavaScript data structure representing the aggregated summary
 * of a site's performance for a specific date.
 */
class DailySiteSummary {
  constructor({
    date,
    location,
    totalEmployeesAssigned = 0,
    presentCount = 0,
    absentCount = 0,
    tasksCompleted = 0,
    tasksPending = 0
  }) {
    this.date = date;
    this.location = location;
    this.totalEmployeesAssigned = totalEmployeesAssigned;
    this.presentCount = presentCount;
    this.absentCount = absentCount;
    this.tasksCompleted = tasksCompleted;
    this.tasksPending = tasksPending;
  }
}

module.exports = DailySiteSummary;
