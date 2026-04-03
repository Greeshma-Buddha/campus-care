import { initialComplaints } from '@/data/mockData';
import StatCard from '@/components/StatCard';
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge';
import { FileText, Clock, CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Link } from 'react-router-dom';

const categoryData = [
  { name: 'Transport', count: 5 }, { name: 'Teaching', count: 4 }, { name: 'Harassment', count: 2 },
  { name: 'Ragging', count: 1 }, { name: 'Library', count: 3 },
];
const weeklyData = [
  { day: 'Mon', complaints: 4 }, { day: 'Tue', complaints: 6 }, { day: 'Wed', complaints: 3 },
  { day: 'Thu', complaints: 8 }, { day: 'Fri', complaints: 5 }, { day: 'Sat', complaints: 2 }, { day: 'Sun', complaints: 1 },
];

export default function AdminDashboard() {
  const open = initialComplaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').length;
  const critical = initialComplaints.filter(c => c.priority === 'Critical');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <div className="gradient-card flex items-center gap-3 rounded-xl border border-border px-4 py-2 shadow-card">
          <TrendingUp className="h-5 w-5 text-success" />
          <div><p className="text-xs text-muted-foreground">Health Score</p><p className="text-lg font-bold text-success">78/100</p></div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={initialComplaints.length} icon={FileText} variant="info" />
        <StatCard title="Open" value={open} icon={Clock} variant="warning" />
        <StatCard title="Resolved Today" value={2} icon={CheckCircle} variant="success" />
        <StatCard title="Escalated" value={critical.length} icon={AlertTriangle} variant="destructive" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Complaints by Category</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryData}><XAxis dataKey="name" tick={{ fill: 'hsl(215 20% 55%)', fontSize: 12 }} /><YAxis tick={{ fill: 'hsl(215 20% 55%)' }} /><Tooltip contentStyle={{ background: 'hsl(222 47% 11%)', border: '1px solid hsl(217 33% 20%)', borderRadius: 8, color: '#fff' }} /><Bar dataKey="count" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Weekly Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={weeklyData}><CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" /><XAxis dataKey="day" tick={{ fill: 'hsl(215 20% 55%)', fontSize: 12 }} /><YAxis tick={{ fill: 'hsl(215 20% 55%)' }} /><Tooltip contentStyle={{ background: 'hsl(222 47% 11%)', border: '1px solid hsl(217 33% 20%)', borderRadius: 8, color: '#fff' }} /><Line type="monotone" dataKey="complaints" stroke="hsl(199, 89%, 48%)" strokeWidth={2} dot={{ fill: 'hsl(199, 89%, 48%)' }} /></LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Recent Complaints</h2>
          <div className="space-y-2">
            {initialComplaints.slice(0, 5).map(c => (
              <Link key={c.id} to={`/admin/complaint/${c.id}`} className="flex items-center justify-between rounded-lg bg-accent/30 p-3 hover:bg-accent/50 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{c.title}</p>
                  <p className="text-xs text-muted-foreground">{c.student} · {c.date}</p>
                </div>
                <div className="ml-3 flex items-center gap-2">
                  <PriorityBadge priority={c.priority} />
                  <StatusBadge status={c.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-destructive"><AlertTriangle className="h-5 w-5" /> Flagged / Urgent</h2>
          <div className="space-y-3">
            {critical.map(c => (
              <Link key={c.id} to={`/admin/complaint/${c.id}`} className="block rounded-lg bg-destructive/10 p-3 border border-destructive/20 hover:bg-destructive/20 transition-colors">
                <p className="text-sm font-medium text-foreground">{c.title}</p>
                <p className="text-xs text-muted-foreground">{c.category} · {c.upvote_count} upvotes</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
