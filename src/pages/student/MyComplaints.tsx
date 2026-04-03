import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MyComplaints() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [ratedIds, setRatedIds] = useState<Set<string>>(new Set());
  const [complaintToRate, setComplaintToRate] = useState<any>(null);
  const [ratingScore, setRatingScore] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchComplaints = async () => {
      const { data } = await supabase
        .from('complaints')
        .select('*')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });
      if (data) setComplaints(data);

      const { data: rat } = await supabase
        .from('ratings')
        .select('complaint_id')
        .eq('student_id', user.id);
      if (rat) setRatedIds(new Set(rat.map(r => r.complaint_id)));
    };
    fetchComplaints();

    const channel = supabase
      .channel('schema-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'complaints', filter: `student_id=eq.${user.id}` }, () => {
        fetchComplaints();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const filtered = complaints.filter(c => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
    return true;
  });

  useEffect(() => {
    if (complaints.length > 0 && ratedIds.size >= 0) {
      const unrated = complaints.find(c => c.status === 'Resolved' && !ratedIds.has(c.id));
      if (unrated && !complaintToRate) {
        setComplaintToRate(unrated);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complaints, ratedIds]);

  const submitRating = async () => {
    if (ratingScore === 0) return toast({ title: 'Please select a rating', variant: 'destructive' });
    setIsSubmittingRating(true);
    try {
      const { error } = await supabase.from('ratings').insert({
        complaint_id: complaintToRate.id,
        department: complaintToRate.category,
        student_id: user?.id,
        student_name: user?.name,
        rating: ratingScore,
        comment: ratingComment
      });
      if (error) throw error;
      setRatedIds(prev => new Set([...prev, complaintToRate.id]));
      setComplaintToRate(null);
      setRatingScore(0);
      setRatingComment('');
      toast({ title: 'Rating submitted successfully!' });
    } catch (e: any) {
      toast({ title: 'Error submitting rating', description: e.message, variant: 'destructive' });
    } finally {
      setIsSubmittingRating(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="mb-6 text-2xl font-bold text-foreground">My Complaints</h1>
      <div className="mb-4 flex flex-wrap gap-3">
        <Select onValueChange={setStatusFilter} defaultValue="all">
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {['Submitted', 'In Progress', 'Resolved', 'Closed'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select onValueChange={setCategoryFilter} defaultValue="all">
          <SelectTrigger className="w-40"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {['Transport', 'Teaching', 'Harassment', 'Ragging', 'Library'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="gradient-card rounded-xl border border-border shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3 hidden sm:table-cell">Category</th>
              <th className="px-4 py-3 hidden md:table-cell">Priority</th>
              <th className="px-4 py-3 hidden md:table-cell">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 hidden sm:table-cell">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="border-b border-border/50 hover:bg-accent/20 transition-colors">
                <td className="px-4 py-3 font-medium text-foreground">{c.title}</td>
                <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{c.category}</td>
                <td className="px-4 py-3 hidden md:table-cell"><PriorityBadge priority={c.priority} /></td>
                <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{c.location}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={c.status} />
                  {c.hod_remark && (
                    <div className="text-xs text-muted-foreground mt-1">
                      HOD Remark: {c.hod_remark}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}</td>
                <td className="px-4 py-3">
                  {c.status === 'Resolved' ? (
                    ratedIds.has(c.id) ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-500/10 text-green-600 border border-green-500/20 cursor-default opacity-80">
                        ✅ Rated
                      </span>
                    ) : (
                      <Button 
                        size="sm" 
                        className="bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
                        onClick={() => setComplaintToRate(c)}
                      >
                        ⭐ Rate
                      </Button>
                    )
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="p-6 text-center text-muted-foreground">No complaints submitted yet!</p>}
      </div>

      <Dialog open={!!complaintToRate} onOpenChange={(open) => !open && setComplaintToRate(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rate the Resolution</DialogTitle>
            <DialogDescription>
              Your complaint "{complaintToRate?.title}" was resolved. Please rate your experience!
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-6 py-4">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRatingScore(star)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star className={`h-10 w-10 ${ratingScore >= star ? 'fill-warning text-warning' : 'text-muted-foreground/30'}`} />
                </button>
              ))}
            </div>
            <Textarea
              placeholder="Leave a comment (optional)..."
              value={ratingComment}
              onChange={e => setRatingComment(e.target.value)}
              className="w-full min-h-[100px]"
            />
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setComplaintToRate(null)}>Maybe Later</Button>
            <Button onClick={submitRating} disabled={isSubmittingRating || ratingScore === 0}>
              {isSubmittingRating ? 'Submitting...' : 'Submit Rating'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
