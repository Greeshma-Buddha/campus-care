import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Megaphone, Loader2, Send } from 'lucide-react';
import { format } from 'date-fns';
import { ErrorBoundary } from '@/App';

export default function StaffAnnouncements() {
  return (
    <ErrorBoundary>
      <StaffAnnouncementsContent />
    </ErrorBoundary>
  );
}

function StaffAnnouncementsContent() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const isRecent = (dateStr: string) => {
    if (!dateStr) return false;
    const annDate = new Date(dateStr);
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    return annDate >= twoDaysAgo;
  };

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setAnnouncements(data || []);
    } catch (e) {
      console.error(e);
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast({ title: 'Please provide both a title and a description', variant: 'destructive' });
      return;
    }

    setIsPosting(true);
    try {
      const newAnn = {
        title,
        description,
        category: 'Notice',
        date: new Date().toISOString().split('T')[0]
      };

      const { data: inserted, error: insertError } = await supabase
        .from('announcements')
        .insert(newAnn)
        .select()
        .single();

      if (insertError) {
        toast({ title: 'Failed to post announcement', description: insertError.message, variant: 'destructive' });
        return;
      }

      if (inserted) {
        setAnnouncements(prev => [inserted, ...(Array.isArray(prev) ? prev : [])]);
      }

      // Broadcast notification to all students
      const { data: students } = await supabase.from('profiles').select('id').eq('role', 'student');
      if (students && students.length > 0) {
        const notifs = students.map((p: any) => ({
          user_id: p.id,
          title: 'New Announcement',
          message: title,
          type: 'general',
          is_read: false
        }));
        await supabase.from('notifications').insert(notifs);
      }

      toast({ title: 'Announcement posted successfully and students notified!' });
      setTitle('');
      setDescription('');
    } catch (e) {
      console.error('Failed to post announcement', e);
    } finally {
      setIsPosting(false);
    }
  };

  const safeAnnouncements = Array.isArray(announcements) ? announcements : [];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Announcements</h1>
        <p className="text-muted-foreground mt-1">Broadcast information to all students</p>
      </div>

      {/* Post New Announcement Form */}
      {user?.role !== 'transport_head' && user?.role !== 'library_head' && (
        <Card className="border-primary/20 shadow-sm">
        <CardHeader className="bg-primary/5 border-b border-primary/10">
          <CardTitle className="flex items-center gap-2 text-primary">
            <Send className="h-5 w-5" /> Post New Announcement
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handlePost} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Title</label>
              <Input 
                placeholder="E.g., Final Semester Examinations Schedule" 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Description</label>
              <Textarea 
                placeholder="Write the full details of the announcement here..." 
                className="min-h-[120px] resize-y"
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" className="gradient-primary w-full sm:w-auto" disabled={isPosting}>
                {isPosting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Posting...</> : 'Post Announcement'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      )}

      {/* List of Past Announcements */}
      <div>
        <h2 className="text-xl font-semibold mb-4 border-b border-border pb-2 flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-muted-foreground" /> Past Announcements
        </h2>
        
        {loading ? (
          <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        ) : safeAnnouncements.length === 0 ? (
          <div className="text-center py-12 rounded-xl border border-dashed border-border text-muted-foreground">
            No announcements yet.
          </div>
        ) : (
          <div className="space-y-4">
            {safeAnnouncements.map((a: any) => (
              <Card key={a?.id || Math.random()} className="hover:shadow-sm transition-all border-l-4 border-l-primary/60">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-foreground">{a?.title || 'Untitled'}</h3>
                      {isRecent(a?.created_at || a?.date) && (
                        <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                          New
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-medium text-muted-foreground bg-muted p-1.5 rounded-md whitespace-nowrap">
                      {(a?.date || a?.created_at) ? format(new Date(a.date || a.created_at), 'dd MMM yyyy') : 'N/A'}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{a?.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
