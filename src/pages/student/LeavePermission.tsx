import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/components/StatusBadge';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { sendPermissionLetterAlert } from '@/lib/email';

export default function LeavePermission() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [leaveDate, setLeaveDate] = useState<Date>(new Date());
  const [leaveTime, setLeaveTime] = useState('');
  const [reason, setReason] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [letterContent, setLetterContent] = useState('');
  const [sending, setSending] = useState(false);
  const [pastRequests, setPastRequests] = useState<any[]>([]);

  useEffect(() => {
    async function fetchPastRequests() {
      if (!user?.id) return;
      const { data: pastRequests } = await supabase
        .from('permission_letters')
        .select('*')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });
      if (pastRequests) setPastRequests(pastRequests);
    }
    fetchPastRequests();
  }, [user?.id]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveDate || !leaveTime || !reason) {
      toast({ title: 'Missing fields', description: 'Please fill all fields.', variant: 'destructive' });
      return;
    }
    
    const formattedDate = format(leaveDate, 'dd MMM yyyy');
    const generatedLetter = `To,
The Class Coordinator,
${user?.department || 'Department'} Department,
Vignan's Institute of Information Technology

Subject: Permission to Leave Campus Early

Respected Ma'am/Sir,

I, ${user?.name || 'Student'}, Roll No. ${user?.rollNo || 'N/A'}, student of ${user?.department || 'Dept'}, ${user?.year || 'Year'}, humbly request your permission to leave the campus on ${formattedDate} at ${leaveTime} due to ${reason}.

I will make sure to complete any missed work and return to campus on time.

Yours sincerely,
${user?.name || 'Student'}
${user?.rollNo || 'Roll No'}
${formattedDate}`;

    setLetterContent(generatedLetter);
    setShowPreview(true);
  };

  const handleSend = async () => {
    setSending(true);
    try {
      const { data, error } = await supabase.from('permission_letters').insert({
        student_id: user?.id,
        student_name: user?.name,
        roll_number: user?.rollNo,
        department: user?.department,
        year: user?.year,
        date: format(leaveDate, 'yyyy-MM-dd'),
        time_of_leaving: leaveTime,
        reason: reason,
        letter_content: letterContent,
        status: 'Pending'
      }).select().single();

      if (error) throw error;

      await sendPermissionLetterAlert({
        studentName: user?.name,
        studentRollNo: user?.rollNo,
        content: letterContent
      });

      toast({ title: '✅ Letter sent successfully!', description: 'Your request is pending approval.' });
      setPastRequests(prev => [data, ...prev]);
      setShowPreview(false);
      setReason('');
      setLeaveTime('');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Campus Leave Permission</h1>

      <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Full Name</Label><Input value={user?.name || ''} readOnly className="mt-1 bg-muted/30" /></div>
            <div><Label>Roll Number</Label><Input value={user?.rollNo || ''} readOnly className="mt-1 bg-muted/30" /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Department</Label><Input value={user?.department || ''} readOnly className="mt-1 bg-muted/30" /></div>
            <div><Label>Year</Label><Input value={user?.year || ''} readOnly className="mt-1 bg-muted/30" /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Date *</Label>
              <Popover><PopoverTrigger asChild>
                <Button variant="outline" className={cn('mt-1 w-full justify-start text-left font-normal', !leaveDate && 'text-muted-foreground')}>
                  <CalendarIcon className="mr-2 h-4 w-4" />{leaveDate ? format(leaveDate, 'PPP') : 'Pick date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={leaveDate} onSelect={(d) => d && setLeaveDate(d)} className="p-3 pointer-events-auto" /></PopoverContent></Popover>
            </div>
            <div>
              <Label>Time of Leaving *</Label>
              <Input type="time" value={leaveTime} onChange={e => setLeaveTime(e.target.value)} required className="mt-1" />
            </div>
          </div>
          <div><Label>Reason for Leaving *</Label><Textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="Enter your reason..." className="mt-1" rows={3} /></div>
          <Button type="submit" className="gradient-primary text-primary-foreground">Generate & Send Letter</Button>
        </form>
      </div>

      {showPreview && (
        <div className="gradient-card rounded-xl border border-border p-6 shadow-card animate-scale-in">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Letter Preview (Editable)</h2>
          <Textarea 
            value={letterContent} 
            onChange={(e) => setLetterContent(e.target.value)} 
            className="min-h-[300px] font-mono whitespace-pre-wrap p-4 text-sm"
          />
          <div className="mt-4 flex gap-3">
            <Button className="gradient-primary text-primary-foreground" disabled={sending} onClick={handleSend}>
              <Send className="mr-2 h-4 w-4" /> {sending ? 'Sending...' : 'Save & Send'}
            </Button>
          </div>
        </div>
      )}

      {/* Past requests */}
      <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Past Leave Requests</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-left text-muted-foreground">
              <th className="px-4 py-2">Date of leaving</th><th className="px-4 py-2">Time of leaving</th><th className="px-4 py-2">Reason</th><th className="px-4 py-2">Status</th>
            </tr></thead>
            <tbody>
              {pastRequests.map(lr => (
                <tr key={lr.id} className="border-b border-border/50">
                  <td className="px-4 py-2 text-foreground">{format(new Date(lr.date), 'dd MMM yyyy')}</td>
                  <td className="px-4 py-2 text-foreground">{lr.time_of_leaving}</td>
                  <td className="px-4 py-2 text-muted-foreground">{lr.reason}</td>
                  <td className="px-4 py-2">
                    <StatusBadge status={lr.status} />
                    {lr.remark && <div className="text-xs text-muted-foreground mt-1">Remark: {lr.remark}</div>}
                  </td>
                </tr>
              ))}
              {pastRequests.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">No past requests found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
