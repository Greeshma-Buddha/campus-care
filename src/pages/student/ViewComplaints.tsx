import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { ThumbsUp, MapPin, Tag, Search, Globe, Loader2 } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { useToast } from '@/hooks/use-toast';

export default function ViewComplaints() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('recent');
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());
  const [upvotingId, setUpvotingId] = useState<string | null>(null);

  useEffect(() => {
    fetchComplaints();
    if (user) {
      fetchUserUpvotes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const fetchComplaints = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('is_public', true)
      .not('category', 'in', '("Teaching","Teaching Staff","Harassment","Ragging")');

    if (!error && data) {
      setComplaints(data);
    }
    setLoading(false);
  };

  const handleUpvote = async (complaint: any) => {
    if (!user || upvotedIds.has(complaint.id)) return;
    setUpvotingId(complaint.id);

    try {
      const { data: existing } = await supabase
        .from('complaint_upvotes')
        .select('id')
        .eq('complaint_id', complaint.id)
        .eq('student_id', user.id)
        .single();
        
      if (existing) {
        setUpvotedIds(prev => new Set(prev).add(complaint.id));
        setUpvotingId(null);
        return;
      }

      // 1. Insert into complaint_upvotes
      const { error: upvoteError } = await supabase
        .from('complaint_upvotes')
        .insert({
          complaint_id: complaint.id,
          student_id: user.id
        });

      if (upvoteError) throw upvoteError;

      // Optimistically update UI
      setUpvotedIds(prev => new Set(prev).add(complaint.id));
      const currentCount = complaint.upvote_count || 0;
      const newCount = currentCount + 1;
      
      setComplaints(prev => prev.map(c => 
        c.id === complaint.id ? { ...c, upvote_count: newCount } : c
      ));

      // 2. Update upvote_count in complaints
      const { error: updateError } = await supabase
        .from('complaints')
        .update({ 
          upvote_count: newCount
        })
        .eq('id', complaint.id);

      if (updateError) throw updateError;

      // 3. If reached 10, update priority and notify
      if (newCount === 10) {
        await supabase
          .from('complaints')
          .update({ priority: 'Critical' })
          .eq('id', complaint.id);

        setComplaints(prev => prev.map(c => 
          c.id === complaint.id ? { ...c, priority: 'Critical' } : c
        ));

        // Send notifications
        await supabase.from('notifications').insert([
          {
            user_id: 'hod', // Assuming 'hod' handles general escalation if not exact id, normally we need hod id, but this is a mock representation
            title: 'Critical Issue Escalation',
            message: `Public issue "${complaint.title}" has reached 10 upvotes.`,
            type: 'escalation'
          }
        ]);
        toast({ title: 'Issue reached 10 upvotes and escalated to Critical!' });
      } else {
        toast({ title: 'Upvote successful!' });
      }
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Failed to upvote', description: e.message, variant: 'destructive' });
    } finally {
      setUpvotingId(null);
    }
  };

  // Filter and Sort
  let displayComplaints = complaints.filter(c => {
    const term = searchQuery.toLowerCase();
    const matchSearch = (c.title?.toLowerCase().includes(term) || c.description?.toLowerCase().includes(term));
    const matchCategory = filterCategory === 'all' 
      ? true 
      : filterCategory === 'other' 
        ? !['Transport', 'Library'].includes(c.category) 
        : c.category === filterCategory;
    return matchSearch && matchCategory;
  });

  displayComplaints.sort((a, b) => {
    if (sortOption === 'recent') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    } else if (sortOption === 'oldest') {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    } else if (sortOption === 'upvoted') {
      return ((b.upvote_count || 0) - (a.upvote_count || 0));
    }
    return 0;
  });

  return (
    <div className="max-w-5xl mx-auto animate-fade-in p-4 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Campus Complaints Board</h1>
          <p className="text-muted-foreground mt-1">View and upvote issues you are also facing</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-card p-4 rounded-xl border border-border shadow-sm">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button 
            variant={filterCategory === 'all' ? 'default' : 'outline'} 
            onClick={() => setFilterCategory('all')}
            className={filterCategory === 'all' ? 'gradient-primary' : ''}
          >All</Button>
          <Button 
            variant={filterCategory === 'Transport' ? 'default' : 'outline'} 
            onClick={() => setFilterCategory('Transport')}
            className={filterCategory === 'Transport' ? 'gradient-primary' : ''}
          >Transport</Button>
          <Button 
            variant={filterCategory === 'Library' ? 'default' : 'outline'} 
            onClick={() => setFilterCategory('Library')}
            className={filterCategory === 'Library' ? 'gradient-primary' : ''}
          >Library</Button>
          <Button 
            variant={filterCategory === 'other' ? 'default' : 'outline'} 
            onClick={() => setFilterCategory('other')}
            className={filterCategory === 'other' ? 'gradient-primary' : ''}
          >Other</Button>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Search issues..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={sortOption} onValueChange={setSortOption}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Most Recent</SelectItem>
              <SelectItem value="upvoted">Most Upvoted</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(n => <Card key={n} className="h-56 animate-pulse bg-muted/40" />)}
        </div>
      ) : displayComplaints.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayComplaints.map((issue) => {
            const hasUpvoted = upvotedIds.has(issue.id);
            const count = issue.upvote_count || 0;
            const isUpdating = upvotingId === issue.id;
            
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
                  <div className="text-xs text-muted-foreground flex items-center gap-1.5 opacity-80">
                    <Globe className="h-3.5 w-3.5" /> Public Issue
                  </div>
                  <Button
                    variant={hasUpvoted ? "default" : "outline"}
                    size="sm"
                    className={`gap-2 transition-all ${hasUpvoted ? 'bg-blue-600 text-white hover:bg-blue-600 border-none opacity-100 cursor-default' : ''}`}
                    onClick={() => handleUpvote(issue)}
                    disabled={hasUpvoted || isUpdating}
                    title={hasUpvoted ? "You already upvoted this" : "Upvote issue"}
                  >
                    {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ThumbsUp className={`w-4 h-4 ${hasUpvoted ? 'fill-current' : ''}`} />}
                    <span>{count}</span>
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-12 rounded-xl border border-dashed border-border text-muted-foreground bg-muted/10">
          <Globe className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
          <p className="font-medium">No complaints found in this category</p>
        </div>
      )}
    </div>
  );
}
