import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Upload, Building2, ArrowRight } from 'lucide-react';
import { getDepartmentForCategory } from '@/data/mockData';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { sendHarassmentAlert } from '@/lib/email';

const categories = ['Transport', 'Teaching', 'Harassment', 'Ragging', 'Library'];
const priorities = ['Low', 'Medium', 'High', 'Critical'];
const locations = ['Hostel', 'Classroom', 'Lab', 'Canteen', 'Library', 'Playground', 'Transport', 'Admin Block'];

const deptList = ['AIDS', 'CIVIL', 'CSE', 'CSE-AI', 'CSE-CS', 'CSE-DS', 'ECE', 'ECM', 'EEE', 'MECH', 'IT'];

export default function SubmitComplaint() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '', description: '', category: '', priority: '', location: '',
    anonymous: false, isPublic: false,
    busRouteId: '', staffDepartment: '', staffName: '', staffSubject: ''
  });
  const [busRoutes, setBusRoutes] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);

  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    async function loadResources() {
      const { data: staff } = await supabase.from('staff_list').select('*');
      if (staff) setStaffList(staff);

      const { data: subjs } = await supabase.from('subjects').select('*');
      if (subjs) setSubjects(subjs);
    }
    loadResources();
  }, []);

  useEffect(() => {
    if (form.category === 'Transport') {
      fetchBusRoutes();
    }
  }, [form.category]);

  const fetchBusRoutes = async () => {
    const { data, error } = await supabase
      .from('bus_routes')
      .select('*')
      .order('route_name', { ascending: true });
    
    console.log('bus routes:', data);
    console.log('bus routes error:', error);
    
    if (data) setBusRoutes(data);
  };

  useEffect(() => {
    if (['Harassment', 'Ragging'].includes(form.category)) {
      setForm(p => ({ ...p, anonymous: true, isPublic: false }));
    } else if (form.category === 'Teaching') {
      setForm(p => ({ ...p, anonymous: false, isPublic: false }));
    } else {
      setForm(p => ({ ...p, anonymous: false }));
    }
  }, [form.category]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateForm = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const routedDept = form.category ? getDepartmentForCategory(form.category) : undefined;
  const selectedRoute = busRoutes.find(r => String(r.id) === String(form.busRouteId));
  const filteredStaff = staffList.filter(s => s.department === form.staffDepartment);
  const filteredSubjects = subjects.filter(s => s.department === form.staffDepartment);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.category || !form.priority || !form.location) {
      toast({ title: 'Missing fields', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }

    const assignedTo = 
      form.category === 'Transport' ? 'transport_head' :
      form.category === 'Library' ? 'library_head' :
      form.category === 'Teaching' ? 'hod' :
      form.category === 'Harassment' ? 'discipline' :
      form.category === 'Ragging' ? 'discipline' : null;

    let trackingCode = null;

    if (['Harassment', 'Ragging'].includes(form.category)) {
      trackingCode = 'CC-' + Math.floor(100000 + Math.random() * 900000);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const complaintData: any = {
      student_id: user?.id,
      title: form.title,
      description: form.description,
      category: form.category,
      priority: form.priority,
      location: form.location,
      status: 'Submitted',
      is_anonymous: form.anonymous,
      is_public: form.isPublic,
      assigned_to: assignedTo,
      tracking_code: trackingCode
    };

    if (form.category === 'Transport' && selectedRoute) {
      complaintData.bus_number = selectedRoute.bus_number;
    } else if (form.category === 'Teaching') {
      complaintData.staff_name = form.staffName;
      complaintData.subject = form.staffSubject;
    }

    const { error } = await supabase.from('complaints').insert(complaintData);

    if (error) {
      toast({ title: 'Submission failed', description: error.message, variant: 'destructive' });
      return;
    }

    if (['Harassment', 'Ragging'].includes(form.category)) {
      await sendHarassmentAlert({
        title: form.title,
        description: form.description,
        location: form.location,
        date: new Date().toLocaleDateString(),
        anonymous: form.anonymous,
        studentName: user?.name,
        studentRollNo: user?.rollNo
      });
      toast({ title: 'Complaint submitted securely!', description: `Tracking ID: ${trackingCode}` });
    } else {
      toast({ title: 'Complaint submitted successfully!' });
    }

    navigate('/my-complaints');
  };

  return (
    <div className="mx-auto max-w-2xl animate-fade-in">
      <h1 className="mb-6 text-2xl font-bold text-foreground">Submit a Complaint</h1>
      <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div><Label>Complaint Title *</Label><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Brief title of your complaint" className="mt-1" /></div>
          <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe the issue in detail..." className="mt-1" rows={4} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Category *</Label>
              <Select onValueChange={v => setForm(p => ({ ...p, category: v }))}><SelectTrigger className="mt-1"><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority *</Label>
              <Select onValueChange={v => setForm(p => ({ ...p, priority: v }))}><SelectTrigger className="mt-1"><SelectValue placeholder="Select priority" /></SelectTrigger>
                <SelectContent>{priorities.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          {/* Auto-routing indicator */}
          {!['Transport', 'Harassment', 'Ragging', 'Teaching', 'Library'].includes(form.category) && routedDept && (
            <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 p-3 animate-fade-in">
              <Building2 className="h-5 w-5 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Auto-routed to: <span className="text-primary">{routedDept.name}</span></p>
                <p className="text-xs text-muted-foreground">Head: {routedDept.head} · Avg resolution: {routedDept.avgResolutionDays} days</p>
              </div>
              <ArrowRight className="h-4 w-4 text-primary" />
            </div>
          )}

          {/* Transportation Extra Fields */}
          {form.category === 'Transport' && (
            <div className="animate-fade-in space-y-4 rounded-lg bg-muted/40 p-4 border border-border">
              <div>
                <Label>Bus Route *</Label>
                <Select onValueChange={v => updateForm('busRouteId', v)}><SelectTrigger className="mt-1"><SelectValue placeholder="Select route" /></SelectTrigger>
                  <SelectContent>
                    {busRoutes.map((route) => (
                      <SelectItem key={route.id} value={String(route.id)}>
                        {route.route_name} - Bus {route.bus_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedRoute && (
                <div className="grid gap-4 sm:grid-cols-2 text-sm">
                  <div><Label className="text-xs text-muted-foreground">Bus Number</Label><div className="font-medium">{selectedRoute.bus_number}</div></div>
                  <div><Label className="text-xs text-muted-foreground">Driver Details</Label><div className="font-medium">{selectedRoute.driver_name} ({selectedRoute.driver_contact})</div></div>
                </div>
              )}
            </div>
          )}

          {/* Teaching Extra Fields */}
          {form.category === 'Teaching' && (
            <div className="animate-fade-in space-y-4 rounded-lg bg-muted/40 p-4 border border-border">
              <div>
                <Label>Department *</Label>
                <Select onValueChange={v => updateForm('staffDepartment', v)}><SelectTrigger className="mt-1"><SelectValue placeholder="Select dept" /></SelectTrigger>
                  <SelectContent>{deptList.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {form.staffDepartment && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Staff Name *</Label>
                    <Select onValueChange={v => updateForm('staffName', v)}><SelectTrigger className="mt-1"><SelectValue placeholder="Select staff" /></SelectTrigger>
                      <SelectContent>
                        {filteredStaff.length ? filteredStaff.map(s => <SelectItem key={s.id} value={s.full_name}>{s.full_name}</SelectItem>) : <SelectItem value="none" disabled>No staff found</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Subject *</Label>
                    <Select onValueChange={v => updateForm('staffSubject', v)}><SelectTrigger className="mt-1"><SelectValue placeholder="Select subject" /></SelectTrigger>
                      <SelectContent>
                        {filteredSubjects.length ? filteredSubjects.map(s => <SelectItem key={s.id} value={s.subject_name}>{s.subject_name}</SelectItem>) : <SelectItem value="none" disabled>No subjects found</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              <div className="text-xs text-primary font-medium">🔒 This complaint is strictly confidential and will only be visible to the HOD.</div>
            </div>
          )}

          {/* Location */}
          <div>
            <Label>Location *</Label>
            <Select onValueChange={v => updateForm('location', v)}><SelectTrigger className="mt-1"><SelectValue placeholder="Select location" /></SelectTrigger>
              <SelectContent>{locations.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          <div>
            <Label>Upload Photo</Label>
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-dashed border-border p-4 text-muted-foreground">
              <Upload className="h-5 w-5" /><span className="text-sm">Click to upload or drag and drop</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            {(form.category === 'Harassment' || form.category === 'Ragging') && (
              <div className="flex items-center gap-3">
                <Switch checked={form.anonymous} onCheckedChange={v => updateForm('anonymous', v)} disabled={['Harassment', 'Ragging'].includes(form.category)} />
                <Label>Submit Anonymously</Label>
              </div>
            )}

            {!['Harassment', 'Ragging', 'Teaching'].includes(form.category) && (
              <div className="flex items-center gap-3">
                <Switch checked={form.isPublic} onCheckedChange={v => updateForm('isPublic', v)} />
                <Label>Make Public on Issue Board</Label>
              </div>
            )}
          </div>

          <Button type="submit" className="w-full gradient-primary text-primary-foreground">Submit Complaint</Button>
        </form>
      </div>
    </div>
  );
}