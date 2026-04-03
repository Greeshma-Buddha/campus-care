import { useAuth } from '@/contexts/AuthContext';
import { departments, initialComplaints, initialDepartmentRatings } from '@/data/mockData';
import StatCard from '@/components/StatCard';
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge';
import StarRating from '@/components/StarRating';
import { FileText, CheckCircle, Clock, Star, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DepartmentDashboard() {
  const { user } = useAuth();
  const dept = departments.find(d => d.id === user?.departmentId);
  const reviews = initialDepartmentRatings.filter(r => r.departmentId === user?.departmentId);
  const deptComplaints = dept ? initialComplaints.filter(c => dept.categories.includes(c.category)) : [];
  const avgRating = dept && dept.ratings.count > 0 ? dept.ratings.odometer / dept.ratings.count : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{dept?.name || 'Department'} Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {user?.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={dept?.totalComplaints || 0} icon={FileText} variant="info" />
        <StatCard title="Resolved" value={dept?.resolvedComplaints || 0} icon={CheckCircle} variant="success" />
        <StatCard title="Avg Resolution" value={`${dept?.avgResolutionDays || 0}d`} icon={Clock} variant="warning" />
        <StatCard title="Avg Rating" value={avgRating.toFixed(1)} icon={Star} variant="default" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Complaints routed to this department */}
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Complaints Assigned to You</h2>
          {deptComplaints.length === 0 ? (
            <p className="text-sm text-muted-foreground">No complaints currently assigned.</p>
          ) : (
            <div className="space-y-2">
              {deptComplaints.map(c => (
                <div key={c.id} className="flex items-center justify-between rounded-lg bg-accent/30 p-3">
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{c.title}</p>
                    <p className="text-xs text-muted-foreground">{c.student} · {c.date}</p>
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

        {/* Recent Reviews */}
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
            <MessageSquare className="h-5 w-5 text-primary" /> Recent Reviews
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reviews yet.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map(r => (
                <div key={r.id} className="rounded-lg bg-accent/20 p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-foreground">{r.studentName}</span>
                    <StarRating rating={r.rating} readonly />
                  </div>
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <Link to="/department/ratings" className="rounded-lg bg-primary/15 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/25 transition-colors">
          View All Department Ratings
        </Link>
      </div>
    </div>
  );
}