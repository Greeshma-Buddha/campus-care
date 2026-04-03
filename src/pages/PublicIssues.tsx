import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { ThumbsUp, MapPin, Tag } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';

export default function PublicIssues() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());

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
        setUpvotedIds(new Set(data.map(u => u.complaint_id)));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchIssues = async () => {
    setLoading(true);
    const query = supabase
      .from('complaints')
      .select('*')
      .eq('is_public', true)
      .not('category', 'in', '("Teaching","Teaching Staff","Harassment","Ragging")')
      .order('created_at', { ascending: false });

    const { data, error } = await query;
    if (!error && data) {
      setIssues(data);
    }
    setLoading(false);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleUpvote = async (issue: any) => {
    if (!user || upvotedIds.has(issue.id)) return;
    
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
      
      setIssues(prev => prev.map(i => i.id === issue.id ? { ...i, upvote_count: newCount } : i));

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

  const categories = ['Transport', 'Teaching', 'Harassment', 'Ragging', 'Library'];

  const filteredIssues = issues.filter(i => {
    const mathCategory = filterCategory === 'all' || i.category === filterCategory;
    const matchStatus = filterStatus === 'all' || i.status === filterStatus;
    return mathCategory && matchStatus;
  });

  return (
    <div className="max-w-5xl mx-auto animate-fade-in p-4 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Public Issue Board</h1>
          <p className="text-muted-foreground mt-1">Vote on issues to bring them to attention.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Submitted">Submitted</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(n => <Card key={n} className="h-48 animate-pulse bg-muted/40" />)}
        </div>
      ) : filteredIssues.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredIssues.map((issue) => {
            const hasUpvoted = upvotedIds.has(issue.id);
            return (
              <Card key={issue.id} className="flex flex-col overflow-hidden hover:shadow-md transition-shadow">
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
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <MapPin className="w-4 h-4" /> {issue.location}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <span>📅 {format(new Date(issue.created_at), 'dd MMM yyyy')}</span>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/10 border-t border-border p-3 flex justify-between items-center">
                  <div className="text-xs text-muted-foreground opacity-70 italic">
                    Student identity hidden
                  </div>
                  <Button
                    variant={hasUpvoted ? "default" : "outline"}
                    size="sm"
                    className={`gap-2 ${hasUpvoted ? 'gradient-primary border-none pointer-events-none' : ''}`}
                    onClick={() => handleUpvote(issue)}
                  >
                    <ThumbsUp className={`w-4 h-4 ${hasUpvoted ? 'fill-current' : ''}`} />
                    <span>{issue.upvote_count || 0}</span>
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-12 rounded-xl border border-dashed border-border text-muted-foreground">
          No public issues found matching your filters.
        </div>
      )}
    </div>
  );
}
