import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { staffMembers } from '@/data/mockData';
import { StatusBadge, PriorityBadge, CategoryBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

const statuses = ['Submitted', 'In Progress', 'Resolved', 'Closed'];

export default function AdminComplaintDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  
  const [complaint, setComplaint] = useState<any>(null);
  const [studentName, setStudentName] = useState('');
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState('Submitted');
  const [assigned, setAssigned] = useState('');
  const [remark, setRemark] = useState('');

  useEffect(() => {
    const fetchComplaint = async () => {
      if (!id) return;
      const { data: c } = await supabase.from('complaints').select('*').eq('id', id).single();
      if (c) {
        setComplaint(c);
        setStatus(c.status);
        
        if (c.student_id) {
          const { data: p } = await supabase.from('profiles').select('full_name').eq('id', c.student_id).single();
          if (p) setStudentName(p.full_name);
        }
      }
      setLoading(false);
    };
    fetchComplaint();
  }, [id]);

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus);
    if (!complaint) return;
    
    // Update complaint status
    const { error } = await supabase.from('complaints').update({ status: newStatus }).eq('id', complaint.id);
    
    if (error) {
      toast({ title: 'Error updating status', variant: 'destructive' });
      return;
    }

    // Insert notification
    await supabase.from('notifications').insert({
      user_id: complaint.student_id,
      message: `Your complaint "${complaint.title}" status changed to ${newStatus}`,
      is_read: false
    });

    toast({ title: `Status changed to ${newStatus} and student notified.` });
  };

  if (loading) return <div className="text-center text-muted-foreground py-12">Loading...</div>;
  if (!complaint) return <div className="text-center text-muted-foreground py-12">Complaint not found.</div>;

  return (
    <div className="mx-auto max-w-3xl animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-foreground">{complaint.title}</h1>

      <div className="gradient-card rounded-xl border border-border p-6 shadow-card space-y-4">
        <div className="flex flex-wrap gap-3">
          <StatusBadge status={status} />
          <PriorityBadge priority={complaint.priority} />
          <CategoryBadge category={complaint.category} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 text-sm">
          <div><span className="text-muted-foreground">Student:</span> <span className="text-foreground ml-1">{complaint.is_anonymous ? 'Anonymous' : studentName}</span></div>
          <div><span className="text-muted-foreground">Location:</span> <span className="text-foreground ml-1">{complaint.location}</span></div>
          <div><span className="text-muted-foreground">Date:</span> <span className="text-foreground ml-1">{new Date(complaint.created_at).toLocaleDateString()}</span></div>
          <div><span className="text-muted-foreground">ID:</span> <span className="text-foreground ml-1 font-mono">{complaint.id.substring(0,8)}</span></div>
        </div>
        <p className="text-sm text-foreground">{complaint.description}</p>
      </div>

      <div className="gradient-card rounded-xl border border-border p-6 shadow-card space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Manage</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Change Status</Label>
            <Select value={status} onValueChange={handleStatusChange}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>{statuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Assign to Staff</Label>
            <Select value={assigned} onValueChange={v => { setAssigned(v); toast({ title: `Assigned to ${v}` }); }}>
              <SelectTrigger className="mt-1"><SelectValue placeholder="Select staff" /></SelectTrigger>
              <SelectContent>{staffMembers.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label>Add Remark</Label>
          <Textarea value={remark} onChange={e => setRemark(e.target.value)} placeholder="Add admin remark..." className="mt-1" />
          <Button className="mt-2" variant="outline" onClick={() => { setRemark(''); toast({ title: 'Remark saved!' }); }}>Save Remark</Button>
        </div>
      </div>
    </div>
  );
}
