import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { StatusBadge } from '@/components/StatusBadge';
import { Loader2, Filter } from 'lucide-react';
import { ErrorBoundary } from '@/App';

export default function StaffComplaints() {
  return (
    <ErrorBoundary>
      <StaffComplaintsContent />
    </ErrorBoundary>
  );
}

function StaffComplaintsContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      let query = supabase.from('complaints').select(`*, profiles(full_name)`);

      if (user?.role === 'hod') {
        query = query.eq('assigned_to', 'hod').in('category', ['Teaching', 'Teaching Staff']);
      } else if (user?.role === 'transport_head') {
        query = query.eq('assigned_to', 'transport_head');
      } else if (user?.role === 'library_head') {
        query = query.eq('assigned_to', 'library_head');
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      setComplaints(data || []);
    } catch (e) {
      console.error(e);
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (complaint: any, selectedStatus: string, remark: string) => {
    console.log('Updating complaint:', complaint?.id);
    console.log('New status:', selectedStatus);

    if (!complaint?.id) return;

    const updatePayload: any = { status: selectedStatus };
    if (user?.role === 'transport_head') {
      updatePayload.transport_remark = remark;
    } else if (user?.role === 'library_head') {
      updatePayload.library_remark = remark;
    } else {
      updatePayload.hod_remark = remark;
    }

    try {
      const { error } = await supabase
        .from('complaints')
        .update(updatePayload)
        .eq('id', complaint.id);

      if (error) {
        toast({ title: 'Error updating complaint', description: error.message, variant: 'destructive' });
        return;
      }

      toast({ title: 'Complaint updated!' });

      await supabase.from('notifications').insert({
        user_id: complaint.student_id,
        title: `Complaint Status Updated: ${selectedStatus}`,
        message: user?.role === 'transport_head' 
          ? `Your transport complaint has been updated to ${selectedStatus} by Transport Head.` 
          : user?.role === 'library_head'
          ? `Your library complaint has been updated to ${selectedStatus} by Library Head.`
          : `Your complaint "${complaint.title}" has been updated to ${selectedStatus} by HOD.\n${remark ? 'Remark: ' + remark : ''}`,
        is_read: false,
        type: 'status_update'
      });
    } catch (e) {
      console.error('Failed to send notification or update:', e);
    } finally {
      fetchComplaints();
    }
  };

  const safeComplaints = Array.isArray(complaints) ? complaints : [];
  const filteredComplaints = statusFilter === 'All' 
    ? safeComplaints 
    : safeComplaints.filter((c: any) => c?.status === statusFilter);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function ComplaintCard({ c }: any) {
    if (!c) return null;
    const [selectedStatus, setSelectedStatus] = useState(c.status);
    const [remark, setRemark] = useState(c.transport_remark || c.library_remark || c.hod_remark || c.remarks || '');
    const [updating, setUpdating] = useState(false);

    let studentName = c.profiles?.full_name || 'Unknown Student';
    if (c.is_anonymous) studentName = 'Anonymous Student';

    const onSave = async () => {
      setUpdating(true);
      await handleUpdate(c, selectedStatus, remark);
      setUpdating(false);
    };

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="bg-muted/10 border-b border-border pb-3">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg line-clamp-1">{c.title || c.subject || 'No Title'}</CardTitle>
              <div className="text-sm text-muted-foreground mt-1 flex items-center gap-3">
                <span className="font-medium text-foreground">{studentName}</span>
                <span>•</span>
                <span>{c.created_at ? format(new Date(c.created_at), 'dd MMM yyyy') : 'N/A'}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={c.status} />
              <Badge variant={c.priority === 'High' ? 'destructive' : 'secondary'}>{c.priority || 'Normal'}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="bg-muted/30 p-3 rounded-lg text-sm grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <span className="text-muted-foreground">Staff Member: </span> 
              <span className="font-medium">{c.staff_name || 'N/A'}</span>
            </div>
            {c.subject && (
              <div>
                <span className="text-muted-foreground">Subject: </span> 
                <span>{c.subject}</span>
              </div>
            )}
            {c.bus_number && (
              <div>
                <span className="text-muted-foreground">Bus Number: </span> 
                <span>{c.bus_number}</span>
              </div>
            )}
          </div>

          <p className="text-sm border-l-2 border-primary/40 pl-3 italic text-muted-foreground">
            {c.description || 'No description provided.'}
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
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Remarks</label>
              <Input 
                placeholder="Add official remark..." 
                value={remark} 
                onChange={(e) => setRemark(e.target.value)} 
              />
            </div>
            <Button onClick={onSave} disabled={updating || (selectedStatus === c.status && remark === (c.transport_remark || c.library_remark || c.hod_remark || c.remarks || ''))} className="w-full sm:w-auto">
              {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Status'}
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
          <h1 className="text-3xl font-bold text-foreground">Manage Complaints</h1>
          <p className="text-muted-foreground mt-1">
            {user?.role === 'transport_head' 
              ? 'Review and resolve transport complaints' 
              : user?.role === 'library_head'
              ? 'Review and resolve library complaints'
              : 'Review and resolve teaching staff complaints'}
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
        <div className="text-center py-12 rounded-xl border border-dashed border-border text-muted-foreground">
          No complaints found matching this status.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredComplaints.map((c: any) => <ComplaintCard key={c?.id || Math.random()} c={c} />)}
        </div>
      )}
    </div>
  );
}
