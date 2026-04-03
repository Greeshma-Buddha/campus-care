import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import StatCard from '@/components/StatCard';
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge';
import { FileText, Clock, CheckCircle, CalendarDays, Send, FolderSearch, AlertTriangle, Bell, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [leaveCount, setLeaveCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [pendingCasesCount, setPendingCasesCount] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    const fetchDashboardData = async () => {
      const { data: cData } = await supabase
        .from('complaints')
        .select('*')
        .eq('student_id', user.id)
        .not('category', 'in', '("Teaching","Harassment","Ragging")')
        .order('created_at', { ascending: false });
      if (cData) setComplaints(cData);

      const { count: leaveCount } = await supabase
        .from('permission_letters')
        .select('*', { count: 'exact' })
        .eq('student_id', user.id);
      setLeaveCount(leaveCount || 0);

      const twoDaysAgo = new Date(
        Date.now() - 2 * 24 * 60 * 60 * 1000
      ).toISOString()

      const { data: notifications } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', twoDaysAgo)
        .order('created_at', { ascending: false })
        .limit(5)

      if (notifications) setNotifications(notifications);

      if (user.role === 'discipline') {
        const { count: dcCount } = await supabase
          .from('complaints')
          .select('*', { count: 'exact', head: true })
          .eq('assigned_to', 'discipline')
          .eq('status', 'Submitted')
          .in('category', ['Harassment', 'Ragging']);
        setPendingCasesCount(dcCount || 0);
      }
    };
    fetchDashboardData();

    // Setup realtime subscription
    const channel = supabase
      .channel('schema-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'complaints', filter: `student_id=eq.${user.id}` }, () => {
        fetchDashboardData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => {
        fetchDashboardData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Hi {user?.name}! 👋</h1>
          <p className="text-muted-foreground">Here's your campus activity overview</p>
        </div>
      </div>

      {user?.role === 'discipline' && (
        <div className="mb-6 gradient-card rounded-xl border-l-4 border-l-destructive bg-destructive/10 p-4 shadow-sm flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-destructive/20 p-2"><Shield className="h-6 w-6 text-destructive" /></div>
            <div>
              <p className="font-bold text-foreground">🚨 Pending Cases: {pendingCasesCount}</p>
              <p className="text-sm text-muted-foreground">Harassment/Ragging cases requiring attention</p>
            </div>
          </div>
          <Link to="/manage-cases"><Button variant="outline" className="border-destructive/30 hover:bg-destructive/20 text-destructive">Review Cases</Button></Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={complaints.length} icon={FileText} variant="info" />
        <StatCard title="Pending" value={complaints.filter(c => c.status === 'Submitted' || c.status === 'In Progress').length} icon={Clock} variant="warning" />
        <StatCard title="Resolved" value={complaints.filter(c => c.status === 'Resolved').length} icon={CheckCircle} variant="success" />
        <StatCard title="Leave Requests" value={leaveCount} icon={CalendarDays} variant="default" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Complaints */}
        <div className="lg:col-span-2 gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Recent Complaints</h2>
          {complaints.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No complaints submitted yet</p>
          ) : (
            <div className="space-y-3">
              {complaints.slice(0, 5).map(c => (
                <div key={c.id} className="flex items-center justify-between rounded-lg bg-accent/30 p-3 cursor-default">
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{c.title}</p>
                    <p className="text-xs text-muted-foreground">{c.category} · {c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div className="ml-3 flex items-center gap-2">
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
            <div className="relative">
              <Bell className="h-5 w-5 text-primary" />
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {notifications.filter((n: any) => !n.is_read).length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {notifications.filter((n: any) => !n.is_read).length}
                </span>
              )}
            </div>
            <h2>Notifications</h2>
          </div>
          <div className="space-y-3">
            {notifications.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No new notifications in the last 2 days</p>
            ) : (
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              notifications.slice(0, 5).map((n: any) => (
                <div key={n.id} className={`rounded-lg p-3 ${n.is_read ? 'bg-accent/30' : 'bg-primary/10 border border-primary/20'}`}>
                  <p className="text-sm text-foreground">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div onClick={() => navigate('/submit-complaint')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <Send className="h-8 w-8 text-primary" />
          <div><p className="font-semibold text-foreground">Submit Complaint</p><p className="text-xs text-muted-foreground">Report an issue</p></div>
        </div>
        <div onClick={() => navigate('/leave-permission')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <CalendarDays className="h-8 w-8 text-success" />
          <div><p className="font-semibold text-foreground">Request Leave</p><p className="text-xs text-muted-foreground">Apply for campus leave</p></div>
        </div>
        <div onClick={() => navigate('/lost-found')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <FolderSearch className="h-8 w-8 text-warning" />
          <div><p className="font-semibold text-foreground">Lost & Found</p><p className="text-xs text-muted-foreground">Report or find items</p></div>
        </div>
      </div>
    </div>
  );
}
