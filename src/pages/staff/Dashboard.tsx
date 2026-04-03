import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useNavigate } from 'react-router-dom';
import { Textarea } from '@/components/ui/textarea';
import { Megaphone, ClipboardList, Clock, CheckCircle, CalendarDays, Loader2, Send, Globe, MessageSquare } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import StatCard from '@/components/StatCard';

export default function StaffDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  if (user?.role === 'hod') {
    return <HODDashboard user={user} toast={toast} />;
  }
  if (user?.role === 'coordinator') {
    return <CoordinatorDashboard user={user} toast={toast} />;
  }
  if (user?.role === 'transport_head') {
    return <TransportDashboard user={user} toast={toast} />;
  }
  if (user?.role === 'library_head') {
    return <LibraryDashboard user={user} toast={toast} />;
  }
  
  return <OtherStaffDashboard user={user} toast={toast} />;
}

// ------------------------------------------------------------------------------------------------
// HOD Dashboard specifically tailored for the HOD role as per requirements
// ------------------------------------------------------------------------------------------------
function HODDashboard({ user, toast }: any) {
  const [allComplaints, setAllComplaints] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Announcement State
  const [annTitle, setAnnTitle] = useState('');
  const [annDesc, setAnnDesc] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    fetchHODData();
  }, []);

  const fetchHODData = async () => {
    setLoading(true);
    
    // Fetch ALL Complaints for Campus Overview
    const { data: allCompData } = await supabase
      .from('complaints')
      .select(`*, profiles(full_name)`)
      .order('created_at', { ascending: false });

    if (allCompData) {
      setAllComplaints(allCompData);
      // Filter my complaints (Teaching and assigned to hod)
      const myCompData = allCompData.filter(c => c.assigned_to === 'hod' && (c.category === 'Teaching' || c.category === 'Teaching Staff'));
      setComplaints(myCompData);
    }

    // Fetch Permission Letters where status = 'Pending'
    const { data: leaveData } = await supabase
      .from('permission_letters')
      .select(`*, profiles(full_name, roll_number)`)
      .eq('status', 'Pending')
      .order('created_at', { ascending: false });

    if (leaveData) setLeaveRequests(leaveData);
    setLoading(false);
  };

  const handlePostAnnouncement = async () => {
    if (!annTitle.trim() || !annDesc.trim()) {
      toast({ title: 'Please enter a title and description.', variant: 'destructive' });
      return;
    }
    setIsPosting(true);
    
    // 1. Insert into announcements table
    const newAnn = {
      title: annTitle,
      description: annDesc,
      category: 'Notice',
      date: new Date().toISOString().split('T')[0]
    };

    const { error: annError } = await supabase.from('announcements').insert(newAnn);
    
    if (annError) {
      toast({ title: 'Failed to post announcement', description: annError.message, variant: 'destructive' });
      setIsPosting(false);
      return;
    }

    // 2. Notify all students
    const { data: students } = await supabase.from('profiles').select('id').eq('role', 'student');
    if (students && students.length > 0) {
      const notifs = students.map(s => ({
        user_id: s.id,
        title: 'New Announcement from HOD',
        message: annTitle,
        type: 'general',
        is_read: false
      }));
      await supabase.from('notifications').insert(notifs);
    }

    toast({ title: 'Announcement posted to all students successfully!' });
    setAnnTitle('');
    setAnnDesc('');
    setIsPosting(false);
  };

  // Campus Overview Derived Stats (All Complaints)
  const totalAllComplaints = allComplaints.length;
  const transportCount = allComplaints.filter(c => c.category === 'Transport').length;
  const teachingCount = allComplaints.filter(c => c.category === 'Teaching' || c.category === 'Teaching Staff').length;
  const libraryCount = allComplaints.filter(c => c.category === 'Library').length;
  const harassmentCount = allComplaints.filter(c => c.category === 'Harassment').length;
  const raggingCount = allComplaints.filter(c => c.category === 'Ragging').length;
  
  const recentAllComplaints = allComplaints; // Global full list

  // My Department Derived Stats (Teaching Only)
  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter(c => c.status === 'Submitted').length;
  const resolvedComplaints = complaints.filter(c => c.status === 'Resolved').length;
  const pendingLeaves = leaveRequests.length;

  const recentComplaints = complaints.slice(0, 3);
  const recentLeaves = leaveRequests.slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-10">
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-6 rounded-xl border border-border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-foreground">HOD Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of department activities and global campus status</p>
        </div>
        <div className="flex items-center gap-4 bg-muted/30 p-3 rounded-lg border border-border">
          <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">
            R
          </div>
          <div>
            <p className="font-semibold text-foreground">Dr. K. Rohit Kumar</p>
            <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5 mt-0.5">
              HOD
            </Badge>
          </div>
        </div>
      </div>

      {/* SECTION 1: Campus Overview */}
      <section className="space-y-6">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Globe className="h-6 w-6 text-muted-foreground" /> Campus Overview (All Departments)
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Global view of all complaints across the institution (Read-Only Awareness)</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="shadow-sm bg-primary/5 border-primary/20">
            <CardContent className="p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Total</p>
              <h3 className="text-3xl font-bold text-primary">{loading ? <Loader2 className="animate-spin mx-auto h-6 w-6" /> : totalAllComplaints}</h3>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground mb-1">Teaching</p>
              <h3 className="text-2xl font-bold text-foreground">{loading ? <span className="opacity-0">-</span> : teachingCount}</h3>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground mb-1">Transport</p>
              <h3 className="text-2xl font-bold text-foreground">{loading ? <span className="opacity-0">-</span> : transportCount}</h3>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground mb-1">Library</p>
              <h3 className="text-2xl font-bold text-foreground">{loading ? <span className="opacity-0">-</span> : libraryCount}</h3>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-warning/30 bg-warning/5">
            <CardContent className="p-4 text-center">
              <p className="text-xs font-medium text-warning mb-1">Harassment</p>
              <h3 className="text-2xl font-bold text-warning">{loading ? <span className="opacity-0">-</span> : harassmentCount}</h3>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-destructive/30 bg-destructive/5">
            <CardContent className="p-4 text-center">
              <p className="text-xs font-medium text-destructive mb-1">Ragging</p>
              <h3 className="text-2xl font-bold text-destructive">{loading ? <span className="opacity-0">-</span> : raggingCount}</h3>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-sm border-border bg-card">
          <CardHeader className="border-b border-border pb-3 bg-muted/10">
            <CardTitle className="text-lg">All Complaints (Campus-Wide)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 text-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" /> Loading...</div>
            ) : recentAllComplaints.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">No global complaints found.</div>
            ) : (
              <div className="divide-y divide-border overflow-y-auto max-h-[400px]">
                {recentAllComplaints.map(c => (
                  <div key={c.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-default">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-background">{c.category}</Badge>
                        <h4 className="font-semibold text-foreground text-sm line-clamp-1">{c.title || c.subject}</h4>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 md:justify-end text-xs whitespace-nowrap">
                      <StatusBadge status={c.status} />
                      <span className="text-muted-foreground w-[80px] text-right">{format(new Date(c.created_at), 'dd MMM yyyy')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>


      {/* SECTION 2: My Department */}
      <section className="space-y-6 pt-6 border-t-[3px] border-border">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-foreground">My Department (Teaching)</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage teaching staff complaints and leave requests</p>
        </div>

        {/* Stats Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-sm">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Complaints</p>
                <h3 className="text-3xl font-bold text-foreground">{loading ? <Loader2 className="animate-spin" /> : totalComplaints}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <ClipboardList className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Pending Complaints</p>
                <h3 className="text-3xl font-bold text-warning">{loading ? <Loader2 className="animate-spin" /> : pendingComplaints}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-warning/10 flex items-center justify-center text-warning">
                <Clock className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Resolved Complaints</p>
                <h3 className="text-3xl font-bold text-success">{loading ? <Loader2 className="animate-spin" /> : resolvedComplaints}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center text-success">
                <CheckCircle className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Pending Leaves</p>
                <h3 className="text-3xl font-bold text-info">{loading ? <Loader2 className="animate-spin" /> : pendingLeaves}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-info/10 flex items-center justify-center text-info">
                <CalendarDays className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Recent Items */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-sm">
              <CardHeader className="border-b border-border pb-4">
                <CardTitle className="text-xl">Recent Teaching Staff Complaints</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="p-6 text-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" /> Loading...</div>
                ) : recentComplaints.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">No recent teaching complaints found.</div>
                ) : (
                  <div className="divide-y divide-border">
                    {recentComplaints.map(c => (
                      <div key={c.id} className="p-4 cursor-default">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-foreground line-clamp-1">{c.title || c.subject}</h4>
                          <div className="flex gap-2">
                            <StatusBadge status={c.status} />
                            <Badge variant={c.priority === 'High' ? 'destructive' : 'secondary'}>{c.priority}</Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{c.description}</p>
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span>Staff: {c.staff_name || 'N/A'}</span>
                          <span>{format(new Date(c.created_at), 'dd MMM yyyy')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="border-b border-border pb-4">
                <CardTitle className="text-xl">Recent Pending Leave Requests</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="p-6 text-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" /> Loading...</div>
                ) : recentLeaves.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">No pending leave requests.</div>
                ) : (
                  <div className="divide-y divide-border">
                    {recentLeaves.map(l => (
                      <div key={l.id} className="p-4 hover:bg-muted/20 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-foreground">{l.profiles?.full_name}</h4>
                          <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">Pending</Badge>
                        </div>
                        <div className="text-sm text-foreground space-y-1 mb-2">
                          <p><span className="text-muted-foreground">Roll No:</span> {l.profiles?.roll_number}</p>
                          <p><span className="text-muted-foreground">Reason:</span> <span className="italic">"{l.reason_for_leave}"</span></p>
                        </div>
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span>Leaving: {l.date_of_leaving} at {l.time_of_leaving}</span>
                          <span>Submitted: {format(new Date(l.created_at), 'dd MMM')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Send Announcement */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="shadow-sm border-primary/20 bg-gradient-to-b from-primary/5 to-transparent">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Send className="h-5 w-5" /> Send Announcement
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Title</label>
                  <Input 
                    placeholder="E.g., Tomorrow is a holiday" 
                    value={annTitle} 
                    onChange={e => setAnnTitle(e.target.value)} 
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Description</label>
                  <Textarea 
                    placeholder="Type the announcement details here..." 
                    className="min-h-[120px] resize-none"
                    value={annDesc}
                    onChange={e => setAnnDesc(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full gradient-primary" 
                  onClick={handlePostAnnouncement}
                  disabled={isPosting}
                >
                  {isPosting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Posting...</> : 'Post Announcement'}
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  This will be posted to the Announcements board and send a notification to all students.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}



// ------------------------------------------------------------------------------------------------
// Original Staff Dashboard for non-HOD roles (Coordinator, Transport, etc.)
// ------------------------------------------------------------------------------------------------
function OtherStaffDashboard({ user, toast }: any) {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchData = async () => {
    if (!user) return;

    if (['discipline', 'staff'].includes(user.role)) {
      let query = supabase
        .from('complaints')
        .select(`*, profiles(full_name)`)
        .order('created_at', { ascending: false });

      if (user.role === 'discipline') {
        query = query.in('category', ['Harassment', 'Ragging']);
      }

      const { data } = await query;
      if (data) setComplaints(data);
    }
  };

  const notifyStudent = async (studentId: string, title: string, message: string) => {
    try {
      await supabase.from('notifications').insert({
        user_id: studentId,
        title,
        message,
        type: 'status_update',
        is_read: false
      });
    } catch (e) {
      console.error('Notification failed', e);
    }
  };

  const handleUpdateComplaint = async (id: string, newStatus: string, remark: string, studentId: string) => {
    const { error } = await supabase
      .from('complaints')
      .update({ status: newStatus, remarks: remark })
      .eq('id', id);

    if (error) {
      toast({ title: 'Error updating complaint', variant: 'destructive' });
      return;
    }

    toast({ title: 'Status updated successfully' });
    await notifyStudent(studentId, `Complaint Status: ${newStatus}`, `Remark: ${remark || 'No remark provided'}`);
    fetchData();
  };



  function ComplaintCard({ c, user, handleUpdateComplaint }: any) {
    const [status, setStatus] = useState(c.status);
    const [remark, setRemark] = useState(c.remarks || '');

    let studentName = c.profiles?.full_name || 'Unknown Student';
    if (c.is_anonymous && user?.role === 'discipline') studentName = 'Anonymous Student';

    return (
      <Card className="mb-4">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg">{c.title}</CardTitle>
            <Badge variant={c.priority === 'High' ? 'destructive' : 'default'}>{c.priority}</Badge>
          </div>
          <div className="text-sm text-muted-foreground flex gap-4">
            <span>By: <span className="font-medium text-foreground">{studentName}</span></span>
            <span>Date: {format(new Date(c.created_at), 'dd MMM yyyy')}</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm border-l-2 border-primary/50 pl-3 italic">{c.description}</p>
          <div className="flex gap-4 items-end mt-4">
            <div className="flex-1">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Submitted">Submitted</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-[2]">
              <Input placeholder="Add a remark..." value={remark} onChange={(e) => setRemark(e.target.value)} />
            </div>
            <Button onClick={() => handleUpdateComplaint(c.id, status, remark, c.student_id)}>Update</Button>
          </div>
        </CardContent>
      </Card>
    );
  }



  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-8 p-4">
      <div>
        <h1 className="text-3xl font-bold">
          {user?.role === 'discipline' ? 'Disciplinary Committee' : 'Staff'} Dashboard
        </h1>
        <p className="text-muted-foreground">Manage your assigned responsibilities</p>
      </div>

      {['discipline', 'staff'].includes(user?.role || '') && (
        <section>
          <h2 className="text-xl font-semibold mb-4 border-b border-border pb-2">Complaints Received</h2>
          {complaints.length > 0 ? complaints.map(c => <ComplaintCard key={c.id} c={c} user={user} handleUpdateComplaint={handleUpdateComplaint} />) : <p className="text-muted-foreground">No complaints currently.</p>}
        </section>
      )}
    </div>
  );
}

function CoordinatorDashboard({ user, toast }: any) {
  const [leaveCount, setLeaveCount] = useState(0);
  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);
  const [approvedLeaveCount, setApprovedLeaveCount] = useState(0);
  const [complaints, setComplaints] = useState<any[]>([]); // public complaints
  const [upvotedIssues, setUpvotedIssues] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    // 1. Leave Requests
    const { data: leaves } = await supabase.from('permission_letters').select('status');
    if (leaves) {
      setLeaveCount(leaves.length);
      setPendingLeaveCount(leaves.filter(l => l.status === 'Pending').length);
      setApprovedLeaveCount(leaves.filter(l => l.status === 'Approved').length);
    }

    // 2. Public Complaints
    const { data: pubData } = await supabase
      .from('complaints')
      .select('*, profiles(full_name)')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(5);
    if (pubData) setComplaints(pubData);

    // 3. Most Upvoted
    const { data: upvotedData } = await supabase
      .from('complaints')
      .select('*, profiles(full_name)')
      .eq('is_public', true)
      .not('upvote_count', 'is', null)
      .order('upvote_count', { ascending: false })
      .limit(5);
    if (upvotedData) setUpvotedIssues(upvotedData);
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-8 p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-6 rounded-xl border border-border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Coordinator Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of campus activity and student requests</p>
        </div>
        <div className="flex items-center gap-4 bg-muted/30 p-3 rounded-lg border border-border">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
            V
          </div>
          <div>
            <p className="font-semibold text-foreground">Mrs. V. Venkata Lakshmi</p>
            <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5 mt-0.5">
              Coordinator
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Leave Requests" value={leaveCount} icon={CalendarDays} variant="default" />
        <StatCard title="Pending" value={pendingLeaveCount} icon={Clock} variant="warning" />
        <StatCard title="Handled" value={approvedLeaveCount} icon={CheckCircle} variant="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground flex items-center gap-2"><Globe className="h-5 w-5" /> Recent Public Issues</h2>
          {complaints.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No public issues submitted yet</p>
          ) : (
            <div className="space-y-3 divide-y divide-border">
              {complaints.map(c => (
                <div key={c.id} className="pt-3 first:pt-0 cursor-default">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-medium text-foreground line-clamp-1 pr-2">{c.title || c.subject}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-xs text-muted-foreground truncate mb-1">{c.description}</p>
                  <p className="text-[10px] text-muted-foreground/70">{format(new Date(c.created_at), 'dd MMM yyyy')}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground flex items-center gap-2"><Megaphone className="h-5 w-5 text-warning" /> Most Upvoted Issues</h2>
          {upvotedIssues.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No upvoted issues found</p>
          ) : (
            <div className="space-y-3 divide-y divide-border">
              {upvotedIssues.map(c => (
                <div key={c.id} className="pt-3 first:pt-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-medium text-foreground line-clamp-1 pr-2">{c.title || c.subject}</p>
                    <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                      {c.upvote_count || 0} Upvotes
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate mb-1">{c.description}</p>
                  <p className="text-[10px] text-muted-foreground/70">Reported by: {c.profiles?.full_name || 'Anonymous'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TransportDashboard({ user }: any) {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<any[]>([]); // Assigned to transport_head
  const [recentComplaints, setRecentComplaints] = useState<any[]>([]);
  const [upvotedIssues, setUpvotedIssues] = useState<any[]>([]);
  
  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    // 1. Total Assigned complaints
    const { data: cData } = await supabase
      .from('complaints')
      .select('status')
      .eq('assigned_to', 'transport_head');
    if (cData) setComplaints(cData);

    // 2. Recent Complaints (Assigned to Transport Head)
    const { data: recentData } = await supabase
      .from('complaints')
      .select('*, profiles(full_name)')
      .eq('assigned_to', 'transport_head')
      .order('created_at', { ascending: false })
      .limit(5);
    if (recentData) setRecentComplaints(recentData);

    // 3. Most Upvoted (Public)
    const { data: upvotedData } = await supabase
      .from('complaints')
      .select('*, profiles(full_name)')
      .eq('is_public', true)
      .not('upvote_count', 'is', null)
      .order('upvote_count', { ascending: false })
      .limit(5);
    if (upvotedData) setUpvotedIssues(upvotedData);
  };

  const pendingCount = complaints.filter((c: any) => c.status === 'Submitted').length;
  const inProgressCount = complaints.filter((c: any) => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter((c: any) => c.status === 'Resolved').length;

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-8 p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-6 rounded-xl border border-border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-1">Manage transport complaints and public issues</p>
        </div>
        <div className="flex items-center gap-4 bg-muted/30 p-3 rounded-lg border border-border">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
            A
          </div>
          <div>
            <p className="font-semibold text-foreground">Anil Kumar</p>
            <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5 mt-0.5">
              Transport Head
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={complaints.length} icon={ClipboardList} variant="default" />
        <StatCard title="Pending" value={pendingCount} icon={Clock} variant="warning" />
        <StatCard title="In Progress" value={inProgressCount} icon={Send} variant="info" />
        <StatCard title="Resolved" value={resolvedCount} icon={CheckCircle} variant="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground flex items-center gap-2"><ClipboardList className="h-5 w-5" /> Recent Complaints</h2>
          {recentComplaints.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No recent complaints assigned to you.</p>
          ) : (
            <div className="space-y-3 divide-y divide-border">
              {recentComplaints.map(c => (
                <div key={c.id} className="pt-3 first:pt-0 cursor-default">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-medium text-foreground line-clamp-1 pr-2">{c.title || c.subject}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-[10px] text-muted-foreground/70">{format(new Date(c.created_at), 'dd MMM yyyy')}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground flex items-center gap-2"><Megaphone className="h-5 w-5 text-warning" /> Most Upvoted Issues</h2>
          {upvotedIssues.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No upvoted issues found.</p>
          ) : (
            <div className="space-y-3 divide-y divide-border">
              {upvotedIssues.map(c => (
                <div key={c.id} className="pt-3 first:pt-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-medium text-foreground line-clamp-1 pr-2">{c.title || c.subject}</p>
                    <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                      {c.upvote_count || 0} Upvotes
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <Badge variant="outline" className="text-[10px]">{c.category}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div onClick={() => navigate('/staff/complaints')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <ClipboardList className="h-8 w-8 text-primary" />
          <div><p className="font-semibold text-foreground">Manage Complaints</p><p className="text-xs text-muted-foreground">Review assigned issues</p></div>
        </div>
        <div onClick={() => navigate('/staff/public-issues')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <Globe className="h-8 w-8 text-warning" />
          <div><p className="font-semibold text-foreground">View Complaints</p><p className="text-xs text-muted-foreground">See public issues</p></div>
        </div>
        <div onClick={() => navigate('/staff/feedback')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <MessageSquare className="h-8 w-8 text-success" />
          <div><p className="font-semibold text-foreground">Feedback</p><p className="text-xs text-muted-foreground">View student feedback</p></div>
        </div>
      </div>
    </div>
  );
}

function LibraryDashboard({ user }: any) {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<any[]>([]); // Assigned to library_head
  const [recentComplaints, setRecentComplaints] = useState<any[]>([]);
  const [upvotedIssues, setUpvotedIssues] = useState<any[]>([]);
  
  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    // 1. Total Assigned complaints
    const { data: cData } = await supabase
      .from('complaints')
      .select('status')
      .eq('assigned_to', 'library_head');
    if (cData) setComplaints(cData);

    // 2. Recent Complaints (Assigned to Library Head)
    const { data: recentData } = await supabase
      .from('complaints')
      .select('*, profiles(full_name)')
      .eq('assigned_to', 'library_head')
      .order('created_at', { ascending: false })
      .limit(5);
    if (recentData) setRecentComplaints(recentData);

    // 3. Most Upvoted (Public)
    const { data: upvotedData } = await supabase
      .from('complaints')
      .select('*, profiles(full_name)')
      .eq('is_public', true)
      .not('upvote_count', 'is', null)
      .order('upvote_count', { ascending: false })
      .limit(5);
    if (upvotedData) setUpvotedIssues(upvotedData);
  };

  const pendingCount = complaints.filter((c: any) => c.status === 'Submitted').length;
  const inProgressCount = complaints.filter((c: any) => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter((c: any) => c.status === 'Resolved').length;

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-8 p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-6 rounded-xl border border-border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-1">Manage library complaints and public issues</p>
        </div>
        <div className="flex items-center gap-4 bg-muted/30 p-3 rounded-lg border border-border">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
            V
          </div>
          <div>
            <p className="font-semibold text-foreground">V. Srinivas Rao</p>
            <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5 mt-0.5">
              Library Head
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={complaints.length} icon={ClipboardList} variant="default" />
        <StatCard title="Pending" value={pendingCount} icon={Clock} variant="warning" />
        <StatCard title="In Progress" value={inProgressCount} icon={Send} variant="info" />
        <StatCard title="Resolved" value={resolvedCount} icon={CheckCircle} variant="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground flex items-center gap-2"><ClipboardList className="h-5 w-5" /> Recent Complaints</h2>
          {recentComplaints.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No recent complaints assigned to you.</p>
          ) : (
            <div className="space-y-3 divide-y divide-border">
              {recentComplaints.map(c => (
                <div key={c.id} className="pt-3 first:pt-0 cursor-default">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-medium text-foreground line-clamp-1 pr-2">{c.title || c.subject}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-[10px] text-muted-foreground/70">{format(new Date(c.created_at), 'dd MMM yyyy')}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="gradient-card rounded-xl border border-border p-5 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-foreground flex items-center gap-2"><Megaphone className="h-5 w-5 text-warning" /> Most Upvoted Issues</h2>
          {upvotedIssues.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No upvoted issues found.</p>
          ) : (
            <div className="space-y-3 divide-y divide-border">
              {upvotedIssues.map(c => (
                <div key={c.id} className="pt-3 first:pt-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-medium text-foreground line-clamp-1 pr-2">{c.title || c.subject}</p>
                    <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                      {c.upvote_count || 0} Upvotes
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <Badge variant="outline" className="text-[10px]">{c.category}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div onClick={() => navigate('/staff/complaints')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <ClipboardList className="h-8 w-8 text-primary" />
          <div><p className="font-semibold text-foreground">Manage Complaints</p><p className="text-xs text-muted-foreground">Review assigned issues</p></div>
        </div>
        <div onClick={() => navigate('/staff/public-issues')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <Globe className="h-8 w-8 text-warning" />
          <div><p className="font-semibold text-foreground">View Complaints</p><p className="text-xs text-muted-foreground">See public issues</p></div>
        </div>
        <div onClick={() => navigate('/staff/feedback')} className="gradient-card flex items-center gap-3 rounded-xl border border-border p-4 shadow-card transition-all hover:shadow-glow hover:border-primary/30 cursor-pointer">
          <MessageSquare className="h-8 w-8 text-success" />
          <div><p className="font-semibold text-foreground">Feedback</p><p className="text-xs text-muted-foreground">View student feedback</p></div>
        </div>
      </div>
    </div>
  );
}
