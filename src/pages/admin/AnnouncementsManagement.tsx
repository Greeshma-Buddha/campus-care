import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { CategoryBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function AnnouncementsManagement() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    const { data, error } = await supabase  
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (error) console.error(error);
    console.log('Announcements:', data);
    
    if (data) setAnnouncements(data);
  };

  const isRecent = (dateStr: string) => {
    if (!dateStr) return false;
    const annDate = new Date(dateStr);
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    return annDate >= twoDaysAgo;
  };

  const deleteAnn = async (id: string) => {
    await supabase.from('announcements').delete().eq('id', id);
    setAnnouncements(prev => prev.filter(a => a.id !== id));
    toast({ title: 'Announcement deleted.' });
  };

  const addAnn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const title = fd.get('title') as string;
    
    const newAnn = {
      title,
      description: fd.get('description') as string,
      category: fd.get('category') as string,
      date: new Date().toISOString().split('T')[0]
    };
    
    // Insert announcement
    const { data: inserted, error } = await supabase.from('announcements').insert(newAnn).select().single();
    
    if (error) {
      toast({ title: 'Failed to post announcement', variant: 'destructive' });
      setLoading(false);
      return;
    }

    if (inserted) {
      setAnnouncements(prev => [inserted, ...prev]);
    }

    // Broadcast notification to all profiles
    const { data: profiles } = await supabase.from('profiles').select('id');
    if (profiles && profiles.length > 0) {
      const notifs = profiles.map(p => ({
        user_id: p.id,
        message: `New announcement: ${title}`,
        is_read: false
      }));
      await supabase.from('notifications').insert(notifs);
    }

    setOpen(false);
    setLoading(false);
    toast({ title: 'Announcement posted & students notified!' });
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Announcements Management</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gradient-primary text-primary-foreground"><Plus className="mr-2 h-4 w-4" /> New Announcement</Button></DialogTrigger>
          <DialogContent className="bg-card">
            <DialogHeader><DialogTitle>Create Announcement</DialogTitle></DialogHeader>
            <form onSubmit={addAnn} className="space-y-4">
              <div><Label>Title</Label><Input name="title" required className="mt-1" /></div>
              <div>
                <Label>Category</Label>
                <Select name="category" required>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{['Notice', 'Maintenance', 'Event'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Description</Label><Textarea name="description" required className="mt-1" /></div>
              <Button type="submit" disabled={loading} className="w-full gradient-primary text-primary-foreground">{loading ? 'Posting...' : 'Post Announcement'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="space-y-4">
        {announcements.length === 0 && <p className="text-muted-foreground text-center py-12 border border-dashed rounded-xl">No announcements yet.</p>}
        {announcements.map(a => (
          <div key={a.id} className="gradient-card rounded-xl border border-border p-5 shadow-card flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold text-foreground">{a.title}</h3>
                {isRecent(a.created_at || a.date) && (
                  <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    New
                  </span>
                )}
                <CategoryBadge category={a.category} />
              </div>
              <p className="text-sm text-muted-foreground">{a.description}</p>
              <p className="mt-2 text-xs text-muted-foreground">{a.date || new Date(a.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-1 ml-3 flex-shrink-0">
              <Button size="sm" variant="outline" onClick={() => toast({ title: 'Edit mode coming soon!' })}><Edit className="h-3 w-3" /></Button>
              <Button size="sm" variant="outline" className="text-destructive" onClick={() => deleteAnn(a.id)}><Trash2 className="h-3 w-3" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
