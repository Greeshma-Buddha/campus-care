import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge';
import { Loader2, Filter, Shield } from 'lucide-react';

export default function ManageCases() {
  const { user } = useAuth();
  const { toast } = useToast();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchComplaints = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('complaints')
      .select(`*, profiles(full_name)`)
      .eq('assigned_to', 'discipline')
      .in('category', ['Harassment', 'Ragging'])
      .order('created_at', { ascending: false });

    if (data) setComplaints(data);
    setLoading(false);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleUpdate = async (complaint: any, selectedStatus: string, remark: string) => {
    const { error } = await supabase
      .from('complaints')
      .update({ status: selectedStatus, discipline_remark: remark })
      .eq('id', complaint.id);

    if (error) {
      toast({ title: 'Error updating case', description: error.message, variant: 'destructive' });
      return;
    }

    toast({ title: 'Case updated successfully!' });

    try {
      if (!complaint.is_anonymous) {
        await supabase.from('notifications').insert({
          user_id: complaint.student_id,
          title: `Discipline Case Status: ${selectedStatus}`,
          message: `Your disciplinary report "${complaint.title}" has been updated to ${selectedStatus} by the Discipline Committee.\n${remark ? 'Remark: ' + remark : ''}`,
          is_read: false,
          type: 'status_update'
        });
      } else {
        await supabase.from('notifications').insert({
          user_id: complaint.student_id,
          title: `Discipline Case Status: ${selectedStatus}`,
          message: `Your anonymous report "${complaint.title}" has been updated to ${selectedStatus} by the Discipline Committee.\n${remark ? 'Remark: ' + remark : ''}`,
          is_read: false,
          type: 'status_update'
        });
      }
    } catch (e) {
      console.error('Failed to send notification:', e);
    }

    fetchComplaints();
  };

  const filteredComplaints = statusFilter === 'All' 
    ? complaints 
    : complaints.filter(c => c.status === statusFilter);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function CaseCard({ c }: any) {
    const [selectedStatus, setSelectedStatus] = useState(c.status);
    const [remark, setRemark] = useState(c.discipline_remark || '');
    const [updating, setUpdating] = useState(false);

    let studentName = c.profiles?.full_name || 'Unknown Student';
    if (c.is_anonymous) studentName = 'Anonymous Student';

    const onSave = async () => {
      setUpdating(true);
      await handleUpdate(c, selectedStatus, remark);
      setUpdating(false);
    };

    return (
      <Card className="hover:shadow-md transition-shadow border-l-4 border-l-destructive/70">
        <CardHeader className="bg-muted/10 border-b border-border pb-3">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20">
                  <Shield className="w-3 h-3 mr-1" /> {c.category}
                </Badge>
                <div className="text-lg text-foreground font-semibold">{c.title}</div>
              </div>
              
              <div className="text-sm text-muted-foreground mt-2 flex items-center gap-3">
                <span className="font-medium text-foreground">{studentName}</span>
                <span>•</span>
                <span>{c.created_at ? format(new Date(c.created_at), 'dd MMM yyyy') : 'N/A'}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={c.status} />
              <PriorityBadge priority={c.priority} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <p className="text-sm border-l-2 border-destructive/40 pl-3 italic text-muted-foreground">
            {c.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border items-end">
            <div className="w-full sm:w-[150px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Submitted">Submitted</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 w-full">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Committee Remarks</label>
              <Input 
                placeholder="Add official discipline remark..." 
                value={remark} 
                onChange={(e) => setRemark(e.target.value)} 
              />
            </div>
            <Button onClick={onSave} disabled={updating || (selectedStatus === c.status && remark === (c.discipline_remark || ''))} className="w-full sm:w-auto">
              {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Case'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Shield className="h-8 w-8 text-destructive" /> Manage Disciplinary Cases
          </h1>
          <p className="text-muted-foreground mt-1">
            Review and resolve reported harassment and ragging incidents.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Filter Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="Submitted">Submitted</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : filteredComplaints.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-dashed border-border text-muted-foreground bg-muted/20">
          <Shield className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="font-medium text-lg">No pending cases</p>
          <p className="text-sm">There are no disciplinary cases matching your filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredComplaints.map(c => <CaseCard key={c.id} c={c} />)}
        </div>
      )}
    </div>
  );
}
