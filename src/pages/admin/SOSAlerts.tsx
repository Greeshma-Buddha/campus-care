import { useState } from 'react';
import { initialSOSAlerts, SOSAlert } from '@/data/mockData';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Shield, MapPin, Clock, CheckCircle } from 'lucide-react';

export default function SOSAlerts() {
  const [alerts, setAlerts] = useState<SOSAlert[]>(initialSOSAlerts);
  const { toast } = useToast();

  const respond = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'Responded' } : a));
    toast({ title: 'Marked as responded!' });
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="h-7 w-7 text-destructive" />
        <h1 className="text-2xl font-bold text-foreground">SOS Alerts</h1>
        <span className="rounded-full bg-destructive/20 px-2.5 py-0.5 text-xs font-bold text-destructive animate-pulse">
          {alerts.filter(a => a.status === 'Active').length} Active
        </span>
      </div>

      <div className="space-y-4">
        {alerts.map(a => (
          <div key={a.id} className={`gradient-card rounded-xl border p-5 shadow-card transition-all ${a.status === 'Active' ? 'border-destructive/50 animate-pulse-glow' : 'border-border'}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-foreground">{a.studentName}</h3>
                  <StatusBadge status={a.status} />
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p className="flex items-center gap-1"><span className="text-foreground font-medium">Roll No:</span> {a.rollNo}</p>
                  <p className="flex items-center gap-1"><MapPin className="h-4 w-4 text-destructive" /> {a.location}</p>
                  <p className="flex items-center gap-1"><Clock className="h-4 w-4" /> {a.timestamp}</p>
                </div>
              </div>
              {a.status === 'Active' && (
                <Button onClick={() => respond(a.id)} className="bg-success text-success-foreground hover:bg-success/90">
                  <CheckCircle className="mr-2 h-4 w-4" /> Mark Responded
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
