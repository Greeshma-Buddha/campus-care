import { cn } from '@/lib/utils';

const statusStyles: Record<string, string> = {
  'Submitted': 'bg-info/20 text-info',
  'In Progress': 'bg-warning/20 text-warning',
  'Resolved': 'bg-success/20 text-success',
  'Closed': 'bg-muted text-muted-foreground',
  'Pending': 'bg-warning/20 text-warning',
  'Approved': 'bg-success/20 text-success',
  'Rejected': 'bg-destructive/20 text-destructive',
  'Active': 'bg-destructive/20 text-destructive',
  'Responded': 'bg-success/20 text-success',
};

const priorityStyles: Record<string, string> = {
  'Low': 'bg-success/20 text-success',
  'Medium': 'bg-warning/20 text-warning',
  'High': 'bg-critical/20 text-critical',
  'Critical': 'bg-destructive/20 text-destructive animate-pulse',
};

const categoryStyles: Record<string, string> = {
  'Notice': 'bg-info/20 text-info',
  'Maintenance': 'bg-warning/20 text-warning',
  'Event': 'bg-success/20 text-success',
};

export const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold', statusStyles[status] || 'bg-muted text-muted-foreground')}>
    {status}
  </span>
);

export const PriorityBadge = ({ priority }: { priority: string }) => (
  <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold', priorityStyles[priority] || 'bg-muted text-muted-foreground')}>
    {priority}
  </span>
);

export const CategoryBadge = ({ category }: { category: string }) => (
  <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold', categoryStyles[category] || 'bg-primary/20 text-primary')}>
    {category}
  </span>
);
