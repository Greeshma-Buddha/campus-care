import { initialComplaints } from '@/data/mockData';
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, Clock, ThumbsUp, CheckCircle } from 'lucide-react';

export default function EscalatedComplaints() {
  const { toast } = useToast();
  const overdue = initialComplaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').slice(0, 3);
  const flagged = initialComplaints.filter(c => c.upvote_count >= 10).slice(0, 2);

  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Escalated Complaints</h1>

      <div className="gradient-card rounded-xl border border-destructive/30 p-6 shadow-card">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-destructive"><Clock className="h-5 w-5" /> Overdue Complaints (7+ days)</h2>
        <div className="space-y-3">
          {overdue.map(c => (
            <div key={c.id} className="flex items-center justify-between rounded-lg bg-destructive/5 border border-destructive/10 p-4">
              <div>
                <p className="font-medium text-foreground">{c.title}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{c.category}</span> · <span className="text-destructive font-semibold flex items-center gap-1"><Clock className="h-3 w-3" /> {Math.floor(Math.random() * 7 + 7)} days elapsed</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <PriorityBadge priority={c.priority} />
                <Button size="sm" variant="destructive" onClick={() => toast({ title: 'Complaint force-resolved!' })}><CheckCircle className="mr-1 h-3 w-3" /> Force Resolve</Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="gradient-card rounded-xl border border-warning/30 p-6 shadow-card">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-warning"><AlertTriangle className="h-5 w-5" /> Community Flagged (10+ upvotes)</h2>
        <div className="space-y-3">
          {flagged.map(c => (
            <div key={c.id} className="flex items-center justify-between rounded-lg bg-warning/5 border border-warning/10 p-4">
              <div>
                <p className="font-medium text-foreground">{c.title}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{c.category}</span> · <span className="text-warning font-semibold flex items-center gap-1"><ThumbsUp className="h-3 w-3" /> {c.upvote_count} upvotes</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={c.status} />
                <Button size="sm" variant="destructive" onClick={() => toast({ title: 'Complaint force-resolved!' })}><CheckCircle className="mr-1 h-3 w-3" /> Force Resolve</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
