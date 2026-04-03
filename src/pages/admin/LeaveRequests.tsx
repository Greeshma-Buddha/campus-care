import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Eye, Check, X, Download } from 'lucide-react';

export default function LeaveRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [viewLetter, setViewLetter] = useState<any | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectRemark, setRejectRemark] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const fetchRequests = async () => {
      const { data: lData } = await supabase
        .from('leave_requests')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (lData) {
        const { data: pData } = await supabase.from('profiles').select('id, full_name, roll_number, department, year');
        const profilesMap: Record<string, any> = {};
        if (pData) pData.forEach(p => profilesMap[p.id] = p);
        
        setRequests(lData.map(r => ({
          ...r,
          profile: profilesMap[r.student_id] || {}
        })));
      }
    };
    fetchRequests();
  }, []);

  const updateStatus = async (id: string, newStatus: string, remark?: string) => {
    const req = requests.find(r => r.id === id);
    if (!req) return;

    const { error } = await supabase.from('leave_requests').update({ status: newStatus, remark }).eq('id', id);
    if (error) {
      toast({ title: 'Error updating leave request', variant: 'destructive' });
      return;
    }

    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: newStatus, remark } : r));

    // Send notification
    await supabase.from('notifications').insert({
      user_id: req.student_id,
      message: `Your leave request has been ${newStatus}`,
      is_read: false
    });

    toast({ title: `Leave ${newStatus.toLowerCase()}!` });
  };

  const approve = (id: string) => updateStatus(id, 'Approved');

  const reject = () => {
    if (!rejectId) return;
    updateStatus(rejectId, 'Rejected', rejectRemark);
    setRejectId(null);
    setRejectRemark('');
  };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const letterText = (r: any) => `To,\nThe Class Coordinator,\n${r.profile?.department || 'Department'}\n\nSubject: Permission to Leave Campus\n\nRespected Sir/Madam,\n\nI, ${r.profile?.full_name || 'Student'}, Roll No. ${r.profile?.roll_number || 'NA'}, student of ${r.profile?.department || ''} ${r.profile?.year || ''}, hereby request permission to leave campus from ${r.start_date || r.date} to ${r.end_date || 'N/A'}.\n\nReason: ${r.reason}\n\nI assure my timely return to campus.\n\nYours sincerely,\n${r.profile?.full_name}\n${r.profile?.roll_number}`;

  return (
    <div className="animate-fade-in">
      <h1 className="mb-6 text-2xl font-bold text-foreground">Leave Requests</h1>
      <div className="gradient-card rounded-xl border border-border shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left text-muted-foreground">
            <th className="px-4 py-3">Student</th><th className="px-4 py-3 hidden sm:table-cell">Roll No</th><th className="px-4 py-3 hidden md:table-cell">Dept</th>
            <th className="px-4 py-3">Leave Range</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th>
          </tr></thead>
          <tbody>{requests.map(r => (
            <tr key={r.id} className="border-b border-border/50 hover:bg-accent/20 transition-colors">
              <td className="px-4 py-3 text-foreground">{r.profile?.full_name || 'Unknown Student'}</td>
              <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{r.profile?.roll_number || 'N/A'}</td>
              <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{r.profile?.department || 'N/A'}</td>
              <td className="px-4 py-3 text-foreground">{r.start_date || r.date} - {r.end_date || '?'}</td>
              <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
              <td className="px-4 py-3">
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => setViewLetter(r)}><Eye className="h-3 w-3" /></Button>
                  {r.status === 'Pending' && <>
                    <Button size="sm" variant="outline" className="text-success" onClick={() => approve(r.id)}><Check className="h-3 w-3" /></Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => setRejectId(r.id)}><X className="h-3 w-3" /></Button>
                  </>}
                  {r.status === 'Approved' && <Button size="sm" variant="outline" onClick={() => toast({ title: 'PDF Downloaded' })}><Download className="h-3 w-3" /></Button>}
                </div>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      {/* View Letter */}
      <Dialog open={!!viewLetter} onOpenChange={() => setViewLetter(null)}>
        <DialogContent className="bg-card max-w-lg">
          <DialogHeader><DialogTitle>Leave Letter - {viewLetter?.profile?.full_name}</DialogTitle></DialogHeader>
          <pre className="whitespace-pre-wrap rounded-lg bg-muted/30 p-4 text-sm text-foreground font-mono">{viewLetter && letterText(viewLetter)}</pre>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={!!rejectId} onOpenChange={() => setRejectId(null)}>
        <DialogContent className="bg-card">
          <DialogHeader><DialogTitle>Reject Leave Request</DialogTitle></DialogHeader>
          <Textarea placeholder="Enter reason for rejection..." value={rejectRemark} onChange={e => setRejectRemark(e.target.value)} />
          <Button variant="destructive" onClick={reject}>Confirm Rejection</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
