import { useState, useEffect } from 'react';
import StarRating from '@/components/StarRating';
import { Building2, Star, TrendingUp, MessageSquare, ChevronDown, ChevronUp, Users, Clock, CheckCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';
import { ErrorBoundary } from '@/App';

const REAL_DEPARTMENTS = [
  { id: 'transport', name: 'Transport Department', head: 'Mr. Anil Kumar', categories: ['Transport'] },
  { id: 'library', name: 'Library Department', head: 'Mr. V. Srinivas Rao', categories: ['Library'] },
  { id: 'hod-cse', name: 'HOD CSE-CS', head: 'Dr. K. Rohit Kumar', categories: ['Teaching'] },
  { id: 'discipline', name: 'Discipline Committee', head: 'Miss. Aneesha Tanmayee', categories: ['Harassment', 'Ragging'] },
];

export default function DepartmentRatings() {
  return (
    <ErrorBoundary>
      <DepartmentRatingsContent />
    </ErrorBoundary>
  );
}

function DepartmentRatingsContent() {
  const [expandedDept, setExpandedDept] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'rating' | 'complaints' | 'name'>('rating');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [ratingsData, setRatingsData] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [complaintsData, setComplaintsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: rat, error: ratError } = await supabase.from('ratings').select('*').order('created_at', { ascending: false });
        const { data: comp, error: compError } = await supabase.from('complaints').select('id, category, status, created_at');

        setRatingsData(rat || []);
        setComplaintsData(comp || []);
      } catch (err) {
        console.error('Failed to fetch ratings or complaints', err);
        setRatingsData([]);
        setComplaintsData([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const safeRatingsData = Array.isArray(ratingsData) ? ratingsData : [];
  const safeComplaintsData = Array.isArray(complaintsData) ? complaintsData : [];

  const deptWithStats = REAL_DEPARTMENTS.map(d => {
    const reviews = safeRatingsData.filter(r => r && d.categories.includes(r.department))
      .map(r => ({
        id: r.id,
        studentName: r.student_name || 'Anonymous',
        rating: r.rating,
        comment: r.comment || '',
        date: r.created_at ? format(new Date(r.created_at), 'dd MMM yyyy') : 'N/A'
      }));

    const count = reviews.length;
    const avgRating = count > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;

    const deptComplaints = safeComplaintsData.filter(c => c && d.categories.includes(c.category));
    const totalComplaints = deptComplaints.length;
    const resolvedComplaints = deptComplaints.filter(c => c.status === 'Resolved' || c.status === 'Closed').length;
    const resolutionRate = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;

    const avgResolutionDays = 2; // placeholder since closed_at isn't tracked

    return { ...d, reviews, avgRating, totalComplaints, resolvedComplaints, resolutionRate, avgResolutionDays, ratings: { count } };
  });

  const sorted = [...deptWithStats].sort((a, b) => {
    if (sortBy === 'rating') return b.avgRating - a.avgRating;
    if (sortBy === 'complaints') return b.totalComplaints - a.totalComplaints;
    return a.name.localeCompare(b.name);
  });

  const validDepts = deptWithStats.filter(d => d.avgRating > 0);
  const overallAvg = validDepts.length > 0 ? validDepts.reduce((s, d) => s + d.avgRating, 0) / validDepts.length : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map(star => {
    const count = safeRatingsData.filter(r => r?.rating === star).length;
    const pct = safeRatingsData.length > 0 ? Math.round((count / safeRatingsData.length) * 100) : 0;
    return { star, count, pct };
  });

  if (loading) return (
    <div className="flex justify-center p-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Department Ratings</h1>
          <p className="text-muted-foreground">Rate and review campus departments based on complaint resolution</p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/15 p-2.5"><Star className="h-5 w-5 text-primary" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Overall Rating</p>
              <p className="text-2xl font-bold text-foreground">{overallAvg.toFixed(1)}<span className="text-sm text-muted-foreground">/5</span></p>
            </div>
          </div>
        </div>
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-success/15 p-2.5"><Building2 className="h-5 w-5 text-success" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Departments</p>
              <p className="text-2xl font-bold text-foreground">{REAL_DEPARTMENTS.length}</p>
            </div>
          </div>
        </div>
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-warning/15 p-2.5"><MessageSquare className="h-5 w-5 text-warning" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Total Reviews</p>
              <p className="text-2xl font-bold text-foreground">{ratingsData.length}</p>
            </div>
          </div>
        </div>
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-info/15 p-2.5"><TrendingUp className="h-5 w-5 text-info" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Top Rated</p>
              <p className="text-lg font-bold text-foreground truncate">{sorted[0]?.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Overall Rating Distribution</h2>
        <div className="space-y-2">
          {ratingDistribution.map(({ star, count, pct }) => (
            <div key={star} className="flex items-center gap-3">
              <span className="w-8 text-sm font-medium text-foreground">{star}★</span>
              <Progress value={pct} className="flex-1 h-3" />
              <span className="w-16 text-right text-sm text-muted-foreground">{count} ({pct}%)</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Sort by:</span>
        {(['rating', 'complaints', 'name'] as const).map(s => (
          <button key={s} onClick={() => setSortBy(s)} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${sortBy === s ? 'bg-primary text-primary-foreground' : 'bg-accent/30 text-muted-foreground hover:bg-accent/50'}`}>
            {s === 'rating' ? 'Rating' : s === 'complaints' ? 'Complaints' : 'Name'}
          </button>
        ))}
      </div>

      {/* Department Cards */}
      <div className="space-y-4">
        {sorted.map(dept => {
          const expanded = expandedDept === dept.id;
          return (
            <div key={dept.id} className="gradient-card rounded-xl border border-border shadow-card overflow-hidden transition-all">
              <button onClick={() => setExpandedDept(expanded ? null : dept.id)} className="flex w-full items-center justify-between p-5 text-left hover:bg-accent/20 transition-colors">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary font-bold text-lg flex-shrink-0">
                    {dept.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-foreground truncate">{dept.name}</h3>
                    <p className="text-sm text-muted-foreground">Head: {dept.head}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="hidden sm:flex items-center gap-4">
                    <div className="text-center">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-warning text-warning" />
                        <span className="text-lg font-bold text-foreground">{dept.avgRating.toFixed(1)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{dept.ratings.count} reviews</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-success">{dept.resolutionRate}%</p>
                      <p className="text-xs text-muted-foreground">Resolved</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-foreground">{dept.avgResolutionDays}d</p>
                      <p className="text-xs text-muted-foreground">Avg Time</p>
                    </div>
                  </div>
                  {expanded ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
                </div>
              </button>

              {expanded && (
                <div className="border-t border-border p-5 space-y-4 animate-fade-in">
                  {/* Mobile stats */}
                  <div className="grid grid-cols-3 gap-3 sm:hidden">
                    <div className="rounded-lg bg-accent/30 p-3 text-center">
                      <Star className="mx-auto h-4 w-4 fill-warning text-warning mb-1" />
                      <p className="text-lg font-bold text-foreground">{dept.avgRating.toFixed(1)}</p>
                      <p className="text-xs text-muted-foreground">{dept.ratings.count} reviews</p>
                    </div>
                    <div className="rounded-lg bg-accent/30 p-3 text-center">
                      <CheckCircle className="mx-auto h-4 w-4 text-success mb-1" />
                      <p className="text-lg font-bold text-success">{dept.resolutionRate}%</p>
                      <p className="text-xs text-muted-foreground">Resolved</p>
                    </div>
                    <div className="rounded-lg bg-accent/30 p-3 text-center">
                      <Clock className="mx-auto h-4 w-4 text-warning mb-1" />
                      <p className="text-lg font-bold text-foreground">{dept.avgResolutionDays}d</p>
                      <p className="text-xs text-muted-foreground">Avg Time</p>
                    </div>
                  </div>

                  {/* Stats bar */}
                  <div className="hidden sm:grid grid-cols-4 gap-4">
                    <div className="rounded-lg bg-accent/30 p-3 flex items-center gap-2">
                      <Users className="h-4 w-4 text-primary" />
                      <div><p className="text-xs text-muted-foreground">Total Complaints</p><p className="font-semibold text-foreground">{dept.totalComplaints}</p></div>
                    </div>
                    <div className="rounded-lg bg-accent/30 p-3 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <div><p className="text-xs text-muted-foreground">Resolved</p><p className="font-semibold text-success">{dept.resolvedComplaints}</p></div>
                    </div>
                    <div className="rounded-lg bg-accent/30 p-3 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-warning" />
                      <div><p className="text-xs text-muted-foreground">Avg Resolution</p><p className="font-semibold text-foreground">{dept.avgResolutionDays} days</p></div>
                    </div>
                    <div className="rounded-lg bg-accent/30 p-3 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-info" />
                      <div><p className="text-xs text-muted-foreground">Categories</p><p className="font-semibold text-foreground text-xs">{dept.categories.join(', ')}</p></div>
                    </div>
                  </div>

                  {/* Reviews */}
                  <div>
                    <h4 className="mb-3 font-semibold text-foreground">Recent Reviews</h4>
                    {dept.reviews.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No reviews yet for this department.</p>
                    ) : (
                      <div className="space-y-3">
                        {dept.reviews.map(r => (
                          <div key={r.id} className="rounded-lg bg-accent/20 p-3">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-foreground">{r.studentName}</span>
                                <StarRating rating={r.rating} readonly />
                              </div>
                              <span className="text-xs text-muted-foreground">{r.date}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{r.comment}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}