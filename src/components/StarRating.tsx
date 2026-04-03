import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  rating: number;
  onChange?: (r: number) => void;
  readonly?: boolean;
}

const StarRating: React.FC<Props> = ({ rating, onChange, readonly }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(i => (
      <Star
        key={i}
        className={cn('h-6 w-6 transition-colors', i <= rating ? 'fill-warning text-warning' : 'text-muted-foreground', !readonly && 'cursor-pointer hover:text-warning')}
        onClick={() => !readonly && onChange?.(i)}
      />
    ))}
  </div>
);

export default StarRating;
