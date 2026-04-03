import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string | number;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'info';
}

const variantStyles = {
  default: 'border-border',
  success: 'border-success/30',
  warning: 'border-warning/30',
  destructive: 'border-destructive/30',
  info: 'border-info/30',
};

const iconStyles = {
  default: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  destructive: 'text-destructive',
  info: 'text-info',
};

const StatCard: React.FC<Props> = ({ title, value, icon: Icon, variant = 'default' }) => (
  <div className={cn('gradient-card rounded-lg border p-5 shadow-card animate-scale-in', variantStyles[variant])}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-1 text-3xl font-bold text-foreground">{value}</p>
      </div>
      <div className={cn('rounded-lg bg-muted p-3', iconStyles[variant])}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  </div>
);

export default StatCard;
