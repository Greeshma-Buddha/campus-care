import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ThumbsUp, MapPin, Tag, Flame, Loader2 } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { useToast } from '@/hooks/use-toast';

export default function MostUpvoted() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());
  const [upvotingId, setUpvotingId] = useState<string | null>(null);

  useEffect(() => {
    fetchIssues();
    if (user?.role === 'student') {
      fetchUserUpvotes();
    }
  }, [user]);

  const fetchUserUpvotes = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('complaint_upvotes')
        .select('complaint_id')
        .eq('student_id', user.id);

      if (!error && data) {
        setUpvotedIds(new Set(data.map(u => u.complaint_id)));
      }
    } catch (e) {
      console.error("Could not fetch user upvotes", e);
    }
  };

  const fetchIssues = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('is_public', true)
      .neq('status', 'Resolved')
      .not('category', 'in', '("Teaching","Teaching Staff","Harassment","Ragging")')
      .gt('upvote_count', 0)
      .order('upvote_count', { ascending: false });

    // Full fallback cleanup
    let sortedData = data || [];
    sortedData.sort((a, b) => {
      const aCount = a.upvote_count || 0;
      const bCount = b.upvote_count || 0;
      return bCount - aCount;
    });

    setIssues(sortedData);
    setLoading(false);
  };

  const handleUpvote = async (issue: any) => {
    if (!user || user.role !== 'student' || upvotedIds.has(issue.id)) return;
    setUpvotingId(issue.id);

    try {
      const { data: existing } = await supabase
        .from('complaint_upvotes')
        .select('id')
        .eq('complaint_id', issue.id)
        .eq('student_id', user.id)
        .single();
        
      if (existing) {
        setUpvotedIds(prev => new Set(prev).add(issue.id));
        setUpvotingId(null);
        return;
      }

      const { error: upvoteError } = await supabase
        .from('complaint_upvotes')
        .insert({
          complaint_id: issue.id,
          student_id: user.id
        });

      if (upvoteError) throw upvoteError;

      setUpvotedIds(prev => new Set(prev).add(issue.id));
      const currentCount = issue.upvote_count || 0;
      const newCount = currentCount + 1;
      
      setIssues(prev => prev.map(i => i.id === issue.id ? { ...i, upvote_count: newCount } : i));

      const { error: updateError } = await supabase
        .from('complaints')
        .update({ 
          upvote_count: newCount
        })
        .eq('id', issue.id);

      if (updateError) throw updateError;
      toast({ title: 'Upvote successful!' });
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Failed to upvote', description: e.message, variant: 'destructive' });
    } finally {
      setUpvotingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto animate-fade-in p-4 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Flame className="w-8 h-8 text-orange-500" /> Most Upvoted Issues
          </h1>
          <p className="text-muted-foreground mt-1">View the highest actively concerning problems on campus.</p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(n => <Card key={n} className="h-56 animate-pulse bg-muted/40" />)}
        </div>
      ) : issues.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {issues.map((issue) => {
            const hasUpvoted = upvotedIds.has(issue.id);
            const count = issue.upvote_count || 0;
            const isUpdating = upvotingId === issue.id;
            const isStudent = user?.role === 'student';
            
            return (
              <Card key={issue.id} className="flex flex-col overflow-hidden hover:shadow-md transition-shadow border-border shadow-sm">
                <CardHeader className="pb-3 border-b border-border bg-muted/20">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="flex items-center gap-1 bg-background">
                      <Tag className="w-3 h-3" /> {issue.category}
                    </Badge>
                    <StatusBadge status={issue.status} />
                  </div>
                  <CardTitle className="text-lg line-clamp-2">{issue.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-4 flex-1">
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {issue.location || 'Campus'}</div>
                    <span>{format(new Date(issue.created_at), 'dd MMM yy')}</span>
                  </div>
                  <p className="text-sm text-foreground/80 line-clamp-2 italic">"{issue.description}"</p>
                </CardContent>
                <CardFooter className="bg-muted/10 border-t border-border p-3 flex justify-between items-center px-4">
                  <div className="text-xs text-muted-foreground flex items-center gap-1.5 opacity-80 font-bold border rounded-full px-2 py-1 bg-orange-500/10 text-orange-600 border-orange-200">
                    <Flame className="h-4 w-4" /> TRENDING
                  </div>
                  {isStudent ? (
                    <Button
                      variant={hasUpvoted ? "default" : "outline"}
                      size="sm"
                      className={`gap-2 transition-all ${hasUpvoted ? 'bg-blue-600 text-white hover:bg-blue-600 border-none opacity-100 cursor-default' : ''}`}
                      onClick={() => handleUpvote(issue)}
                      disabled={hasUpvoted || isUpdating}
                      title={hasUpvoted ? "You already upvoted this" : "Upvote issue"}
                    >
                      {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ThumbsUp className={`w-4 h-4 ${hasUpvoted ? 'fill-current' : ''}`} />}
                      <span className="text-base font-bold">{count}</span>
                    </Button>
                  ) : (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold shadow-sm border border-primary/20">
                      <ThumbsUp className="w-4 h-4" /> {count}
                    </div>
                  )}
                </CardFooter>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 rounded-xl border border-dashed border-border text-muted-foreground bg-muted/10">
          <Flame className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
          <p className="font-medium text-lg">No highly upvoted issues yet</p>
          <p className="text-sm mt-1">Issues that gain traction will appear here</p>
        </div>
      )}
    </div>
  );
}
