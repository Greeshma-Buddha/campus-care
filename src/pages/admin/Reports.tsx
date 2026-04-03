import { campusAreas } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const catData = [
  { name: 'Water', count: 3 }, { name: 'Electricity', count: 2 }, { name: 'Infra', count: 4 },
  { name: 'Canteen', count: 3 }, { name: 'Library', count: 2 }, { name: 'Ragging', count: 1 },
];
const weeklyData = [
  { day: 'Mon', count: 4 }, { day: 'Tue', count: 6 }, { day: 'Wed', count: 3 },
  { day: 'Thu', count: 8 }, { day: 'Fri', count: 5 }, { day: 'Sat', count: 2 }, { day: 'Sun', count: 1 },
];
const statusData = [
  { name: 'Submitted', value: 3 }, { name: 'In Progress', value: 3 }, { name: 'Resolved', value: 2 },
];
const resolutionData = [
  { dept: 'CSE', days: 2.5 }, { dept: 'ECE', days: 3.1 }, { dept: 'ME', days: 4.2 }, { dept: 'Civil', days: 1.8 }, { dept: 'Admin', days: 3.5 },
];
const PIE_COLORS = ['hsl(199, 89%, 48%)', 'hsl(38, 92%, 50%)', 'hsl(142, 71%, 45%)'];

const heatColors: Record<string, string> = { low: 'bg-success/20 border-success/30', medium: 'bg-warning/20 border-warning/30', high: 'bg-critical/20 border-critical/30', critical: 'bg-destructive/20 border-destructive/30' };

export default function Reports() {
  const { toast } = useToast();
  const tooltipStyle = { background: 'hsl(222, 47%, 11%)', border: '1px solid hsl(217, 33%, 20%)', borderRadius: 8, color: '#fff' };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
        <Button variant="outline" onClick={() => toast({ title: 'PDF exported!' })}><Download className="mr-2 h-4 w-4" /> Export PDF</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 font-semibold text-foreground">Complaints by Category</h2>
          <ResponsiveContainer width="100%" height={250}><BarChart data={catData}><XAxis dataKey="name" tick={{ fill: 'hsl(215,20%,55%)', fontSize: 12 }} /><YAxis tick={{ fill: 'hsl(215,20%,55%)' }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="count" fill="hsl(217,91%,60%)" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer>
        </div>
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 font-semibold text-foreground">Weekly Trend</h2>
          <ResponsiveContainer width="100%" height={250}><LineChart data={weeklyData}><CartesianGrid strokeDasharray="3 3" stroke="hsl(217,33%,20%)" /><XAxis dataKey="day" tick={{ fill: 'hsl(215,20%,55%)', fontSize: 12 }} /><YAxis tick={{ fill: 'hsl(215,20%,55%)' }} /><Tooltip contentStyle={tooltipStyle} /><Line type="monotone" dataKey="count" stroke="hsl(199,89%,48%)" strokeWidth={2} /></LineChart></ResponsiveContainer>
        </div>
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 font-semibold text-foreground">Complaints by Status</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart><Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
              {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
            </Pie><Tooltip contentStyle={tooltipStyle} /></PieChart>
          </ResponsiveContainer>
        </div>
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 font-semibold text-foreground">Resolution Time by Dept (days)</h2>
          <ResponsiveContainer width="100%" height={250}><BarChart data={resolutionData}><XAxis dataKey="dept" tick={{ fill: 'hsl(215,20%,55%)', fontSize: 12 }} /><YAxis tick={{ fill: 'hsl(215,20%,55%)' }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="days" fill="hsl(142,71%,45%)" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer>
        </div>
      </div>

      {/* Heatmap */}
      <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
        <h2 className="mb-4 font-semibold text-foreground">Campus Heatmap</h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {campusAreas.map(area => (
            <div key={area.name} className={`rounded-lg border p-4 text-center transition-all ${heatColors[area.color]}`}>
              <p className="font-medium text-foreground text-sm">{area.name}</p>
              <p className="text-2xl font-bold text-foreground mt-1">{area.complaints}</p>
              <p className="text-xs text-muted-foreground">complaints</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-success/40" /> Low</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-warning/40" /> Medium</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-critical/40" /> High</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-destructive/40" /> Critical</span>
        </div>
      </div>
    </div>
  );
}
