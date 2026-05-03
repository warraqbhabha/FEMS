export const activityIcon = (type) => {
  if (type === 'task_completed') return 'check';
  if (type === 'task_created') return 'inbox';
  return 'calendar';
};
export const activityIconTone = (type) => {
  if (type === 'task_completed') return 'bg-brand-50 text-brand-700';
  if (type === 'task_created') return 'bg-accent-50 text-accent-700';
  return 'bg-slate-100 text-ink-muted';
};
