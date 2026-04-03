import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Eye, CalendarDays, Clock, FileText, UserCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ErrorBoundary } from '@/App';

export default function StaffLeaveRequests() {
  return (
    <ErrorBoundary>
      <StaffLeaveRequestsContent />
    </ErrorBoundary>
  );
}

function StaffLeaveRequestsContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      // Fetch all permission letters for the HOD to see or manage
      const { data, error } = await supabase
        .from('permission_letters')
        .select(`
          *,
          profiles(full_name, roll_number, department, year)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setRequests(data || []);
    } catch (err) {
      console.error('Failed to fetch requests', err);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: string, newStatus: string, remark: string, studentId: string) => {
    if (newStatus === 'Rejected' && !remark.trim()) {
      toast({ title: 'A remark is required to reject a request', variant: 'destructive' });
      return;
    }

    try {
      const { error } = await supabase
        .from('permission_letters')
        .update({
          status: newStatus,
          approved_by: user?.role === 'hod' ? 'hod' : user?.role,
          hod_remark: remark
        })
        .eq('id', id);

      if (error) {
        toast({ title: 'Error updating request', description: error.message, variant: 'destructive' });
        return;
      }

      toast({ title: `Leave request ${newStatus.toLowerCase()} successfully` });

      // Notify Student
      let message = `Reason: ${remark || 'None'}`;
      if (newStatus === 'Approved') {
        message = 'Your permission letter has been approved by HOD.';
      } else if (newStatus === 'Rejected') {
        message = `Your permission letter has been rejected. Reason: ${remark}`;
      }

      await supabase.from('notifications').insert({
        user_id: studentId,
        title: `Leave Permission ${newStatus}`,
        message,
        type: 'status_update',
        is_read: false
      });
    } catch (e) {
      console.error('Failed to notify student or update', e);
    } finally {
      fetchRequests();
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function LeaveCard({ r, isPending }: any) {
    const [remark, setRemark] = useState('');
    const [updating, setUpdating] = useState(false);

    if (!r) return null;

    const onAction = async (status: string) => {
      setUpdating(true);
      await handleUpdate(r?.id, status, remark, r?.student_id);
      setUpdating(false);
    };

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="bg-muted/10 border-b border-border pb-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/15 flex items-center justify-center text-primary font-bold">
                <UserCircle className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-lg">{r?.profiles?.full_name || 'Unknown Student'}</CardTitle>
                <div className="text-sm text-muted-foreground flex gap-2 items-center">
                  <span className="font-mono bg-muted/40 px-1 py-0.5 rounded text-xs">{r?.profiles?.roll_number || 'N/A'}</span>
                  <span>{r?.profiles?.department || 'N/A'}</span>
                  <span>Year {r?.profiles?.year || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-muted/20 p-3 rounded-lg border border-border/50">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Date: {r?.date_of_leaving ? format(new Date(r.date_of_leaving), 'dd MMM yyyy') : 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Time: {r?.time_of_leaving || 'N/A'}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-muted-foreground text-xs block mb-1">Reason for Leave:</span>
              <p className="italic bg-card p-2 rounded border border-border">{r?.reason_for_leave || 'N/A'}</p>
            </div>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto" size="sm">
                <Eye className="mr-2 h-4 w-4" /> View Full Letter
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl h-[80vh] flex flex-col">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" /> Full Permission Letter
                </DialogTitle>
              </DialogHeader>
              <div className="flex-1 overflow-auto bg-muted/30 p-4 rounded-lg border border-border font-serif whitespace-pre-wrap leading-relaxed">
                {r?.letter_content || 'No content provided'}
              </div>
            </DialogContent>
          </Dialog>

        </CardContent>

        {isPending ? (
          <CardFooter className="bg-muted/10 border-t border-border p-4 flex flex-col sm:flex-row gap-3">
            <Input 
              placeholder="Add remark (required for rejection)..." 
              value={remark} 
              onChange={e => setRemark(e.target.value)} 
              className="flex-1 w-full"
            />
            <div className="flex gap-2 w-full sm:w-auto">
              <Button 
                variant="outline" 
                className="flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive" 
                onClick={() => onAction('Rejected')}
                disabled={updating}
              >
                Reject
              </Button>
              <Button 
                className="flex-1 gradient-primary text-primary-foreground" 
                onClick={() => onAction('Approved')}
                disabled={updating}
              >
                {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Approve'}
              </Button>
            </div>
          </CardFooter>
        ) : (
          <CardFooter className="bg-muted/10 border-t border-border p-4">
            <div className="w-full text-sm">
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
                <p>Status: <span className={r?.status === 'Approved' ? 'text-success font-medium' : 'text-destructive font-medium'}>{r?.status || 'Unknown'}</span></p>
                <p>Handled By: <span className="capitalize text-foreground font-medium">{r?.approved_by || 'Unknown'}</span></p>
              </div>
              {r?.hod_remark && (
                <p className="mt-2 text-foreground"><span className="text-muted-foreground">HOD Remark: </span>{r?.hod_remark}</p>
              )}
              {r?.coordinator_remark && (
                <p className="mt-1 text-foreground"><span className="text-muted-foreground">Coordinator Remark: </span>{r?.coordinator_remark}</p>
              )}
            </div>
          </CardFooter>
        )}
      </Card>
    );
  }

  const safeRequests = Array.isArray(requests) ? requests : [];
  const pendingRequests = safeRequests.filter((r: any) => r && r?.status === 'Pending');
  const handledRequests = safeRequests.filter((r: any) => r && (r?.status === 'Approved' || r?.status === 'Rejected'));

  return (
    <div className="max-w-5xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Leave Requests</h1>
        <p className="text-muted-foreground mt-1">Manage and approve student permission letters</p>
      </div>

      <Tabs defaultValue="Pending" className="w-full">
        <TabsList className="mb-6 bg-muted/50 p-1 border border-border rounded-xl">
          <TabsTrigger value="Pending" className="rounded-lg px-6">
            Pending ({pendingRequests.length})
          </TabsTrigger>
          <TabsTrigger value="Approved" className="rounded-lg px-6">
            Handled ({handledRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="Pending" className="space-y-4">
          {loading ? (
            <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
          ) : pendingRequests.length === 0 ? (
            <div className="text-center py-12 rounded-xl border border-dashed border-border text-muted-foreground">
              No pending leave requests at the moment.
            </div>
          ) : (
            pendingRequests.map((r: any) => <LeaveCard key={r?.id || Math.random()} r={r} isPending={true} />)
          )}
        </TabsContent>

        <TabsContent value="Approved" className="space-y-4">
          {loading ? (
            <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
          ) : handledRequests.length === 0 ? (
            <div className="text-center py-12 rounded-xl border border-dashed border-border text-muted-foreground">
              No approved or rejected leave requests yet.
            </div>
          ) : (
            handledRequests.map((r: any) => <LeaveCard key={r?.id || Math.random()} r={r} isPending={false} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
