export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
export const TASK_CATEGORIES = ['Irrigation', 'Planting', 'Harvesting', 'Equipment Maintenance', 'Livestock Care', 'General'];
export const STATUS_VARIANT = {
  Pending: 'neutral',
  'In Progress': 'warning',
  Completed: 'success',
};
export const PRIORITY_VARIANT = {
  Low: 'success',
  Medium: 'info',
  High: 'warning',
  Urgent: 'danger',
};
export const ATTENDANCE_VARIANT = {
  Present: 'success',
  Absent: 'danger',
  'Half-day': 'warning',
  Leave: 'info',
};
export const scoreVariant = (score) => {
  if (score >= 85) return 'brand';
  if (score >= 70) return 'success';
  if (score >= 50) return 'warning';
  return 'danger';
};
