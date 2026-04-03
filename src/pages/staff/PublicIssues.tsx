import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ThumbsUp, MapPin, Tag, Loader2, Globe } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { ErrorBoundary } from '@/App';

export default function StaffPublicIssues() {
  return (
    <ErrorBoundary>
      <StaffPublicIssuesContent />
    </ErrorBoundary>
  );
}

function StaffPublicIssuesContent() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    if (user) fetchUserUpvotes();
    fetchIssues();
  }, [user]);

  const fetchUserUpvotes = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('complaint_upvotes')
        .select('complaint_id')
        .eq('student_id', user.id);

      if (!error && data) {
        setUpvotedIds(new Set(data.map((u: any) => u.complaint_id)));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpvote = async (issue: any) => {
    if (!user || !issue?.id || upvotedIds.has(issue.id)) return;
    
    try {
      const { data: existing } = await supabase
        .from('complaint_upvotes')
        .select('id')
        .eq('complaint_id', issue.id)
        .eq('student_id', user.id)
        .single();
        
      if (existing) {
        setUpvotedIds(prev => new Set(prev).add(issue.id));
        return;
      }

      await supabase
        .from('complaint_upvotes')
        .insert({
          complaint_id: issue.id,
          student_id: user.id
        });

      setUpvotedIds(prev => new Set(prev).add(issue.id));
      const currentCount = issue.upvote_count || 0;
      const newCount = currentCount + 1;
      
      setIssues(prev => (Array.isArray(prev) ? prev : []).map((i: any) => i.id === issue.id ? { ...i, upvote_count: newCount } : i));

      await supabase
        .from('complaints')
        .update({ 
          upvote_count: newCount
        })
        .eq('id', issue.id);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .eq('is_public', true)
        .not('category', 'in', '("Teaching","Teaching Staff","Harassment","Ragging")')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIssues(data || []);
    } catch (e) {
      console.error(e);
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string, oldStatus: string, studentId: string) => {
    if (newStatus === oldStatus) return;

    try {
      const { error } = await supabase
        .from('complaints')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) {
        toast({ title: 'Error updating status', variant: 'destructive' });
        return;
      }

      toast({ title: 'Public issue status updated successfully' });

      // Notify original reporter
      if (studentId) {
        await supabase.from('notifications').insert({
          user_id: studentId,
          title: `Public Issue Update: ${newStatus}`,
          message: `The status of your public issue has been updated to ${newStatus}.`,
          type: 'status_update',
          is_read: false
        });
      }
    } catch (e) {
      console.error('Failed to notify student or update', e);
    } finally {
      fetchIssues();
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function IssueCard({ issue }: any) {
    if (!issue) return null;
    const [status, setStatus] = useState(issue.status);
    const [updating, setUpdating] = useState(false);
    const isHOD = user?.role === 'hod';

    const handleSave = async () => {
      setUpdating(true);
      await updateStatus(issue.id, status, issue.status, issue.student_id);
      setUpdating(false);
    };

    return (
      <Card className="flex flex-col overflow-hidden hover:shadow-md transition-all border-border shadow-sm">
        <CardHeader className="pb-3 bg-muted/20 border-b border-border">
          <div className="flex justify-between items-start mb-2">
            <Badge variant="outline" className="flex items-center gap-1 bg-background text-foreground/80 border-border">
              <Tag className="w-3 h-3" /> {issue.category || 'General'}
            </Badge>
            <StatusBadge status={issue.status} />
          </div>
          <CardTitle className="text-lg line-clamp-2 text-foreground">{issue.title || 'No Title'}</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 flex-1 space-y-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground border-b border-border/50 pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary/70" /> 
              <span className="font-medium text-foreground/80">{issue.location || 'Campus'}</span>
            </div>
            <span>{issue.created_at ? format(new Date(issue.created_at), 'dd MMM yyyy') : 'N/A'}</span>
          </div>

          <p className="text-sm text-muted-foreground italic line-clamp-3">"{issue.description || 'No description'}"</p>

          {!isHOD && user?.role !== 'transport_head' && user?.role !== 'library_head' && (
            <div className="pt-2 flex flex-col sm:flex-row items-end gap-3">
              <div className="w-full sm:w-auto flex-1">
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Update Status</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Submitted">Submitted</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleSave} 
                disabled={updating || status === issue.status}
                className="w-full sm:w-auto"
              >
                {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
              </Button>
            </div>
          )}
        </CardContent>
        <div className="bg-muted/10 border-t border-border p-3 flex justify-between items-center px-6">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5 opacity-80">
            <Globe className="h-3.5 w-3.5" /> Public Board
          </div>
          {['transport_head', 'library_head'].includes(user?.role || '') ? (
            <Button
              variant={upvotedIds.has(issue.id) ? "default" : "outline"}
              size="sm"
              className={`gap-2 transition-all ${upvotedIds.has(issue.id) ? 'bg-blue-600 text-white hover:bg-blue-600 border-none' : ''}`}
              onClick={() => handleUpvote(issue)}
              disabled={upvotedIds.has(issue.id)}
            >
              <ThumbsUp className={`w-4 h-4 ${upvotedIds.has(issue.id) ? 'fill-current' : ''}`} />
              <span>{issue.upvote_count || 0}</span>
            </Button>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
              <ThumbsUp className="w-4 h-4" /> {issue.upvote_count || 0}
            </div>
          )}
        </div>
      </Card>
    );
  }

  const safeIssues = Array.isArray(issues) ? issues : [];

  return (
    <div className="max-w-5xl mx-auto animate-fade-in p-4 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {user?.role === 'hod' ? 'View Complaints' : 'Manage Public Issues'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {user?.role === 'hod' ? 'View campus-wide public issues (Read-only)' : 'Review and update the status of general campus problems'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(n => <Card key={n} className="h-56 animate-pulse bg-muted/40 border-none" />)}
        </div>
      ) : safeIssues.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {safeIssues.map((issue: any) => <IssueCard key={issue?.id || Math.random()} issue={issue} />)}
        </div>
      ) : (
        <div className="text-center py-16 rounded-xl border border-dashed border-border bg-muted/10 text-muted-foreground">
          <Globe className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
          <p className="font-medium">No public issues requiring attention.</p>
          <p className="text-sm mt-1">Teaching, harassment, and ragging topics are hidden from here.</p>
        </div>
      )}
    </div>
  );
}
