import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

export default function Register() {
  const [activeTab, setActiveTab] = useState<'student' | 'staff'>('student');
  const [form, setForm] = useState({ name: '', rollNo: '', email: '', department: '', year: '', hostel: '', password: '', confirmPassword: '', employeeId: '' });
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleRollNoBlur = async () => {
    if (!form.rollNo) return;
    try {
      const { data } = await supabase
        .from('approved_students')
        .select('*')
        .eq('roll_number', form.rollNo)
        .single();
      
      if (data) {
        setForm(p => ({
          ...p,
          name: data.full_name || p.name,
          department: data.department || p.department,
          year: data.year || p.year,
        }));
      }
    } catch (err) {
      // Silently ignore, handled on submit
    }
  };

  const handleEmployeeIdBlur = async () => {
    if (!form.employeeId) return;
    try {
      const { data } = await supabase
        .from('approved_staff')
        .select('*')
        .eq('employee_id', form.employeeId)
        .single();
      
      if (data) {
        setForm(p => ({
          ...p,
          name: data.full_name || p.name,
          department: data.department || p.department,
        }));
      }
    } catch (err) {
      // Silently ignore, handled on submit
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (form.password !== form.confirmPassword) {
        toast({ title: '❌ Passwords do not match.', variant: 'destructive' });
        setLoading(false);
        return;
      }

      // BEFORE Any registration check if email already exists
      const { data: emailExists } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', form.email)
        .single();
        
      if (emailExists) {
        toast({ title: 'Already registered! Please login', variant: 'destructive' });
        setLoading(false);
        return;
      }

      if (activeTab === 'student') {
        const { data: approved, error: approvedError } = await supabase
          .from('approved_students')
          .select('*')
          .eq('roll_number', form.rollNo)
          .single();
          
        if (approvedError || !approved) {
          toast({ title: '❌ Roll number not found.', description: 'Only enrolled students can register.', variant: 'destructive' });
          setLoading(false);
          return;
        }

        if (approved.email !== form.email) {
          toast({ title: '❌ Email mismatch', description: 'Email does not match our records for this roll number.', variant: 'destructive' });
          setLoading(false);
          return;
        }

        const { data, error: authError } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
        });

        if (authError) {
          toast({ title: 'Auth Error', description: authError.message, variant: 'destructive' });
          setLoading(false);
          return;
        }

        if (data?.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              full_name: form.name,
              roll_number: form.rollNo,
              email: form.email,
              department: form.department,
              year: form.year,
              hostel_or_dayscholar: form.hostel,
              role: 'student',
              employee_id: null,
              designation: null,
              phone: null
            });

          if (profileError) {
            console.error('Profile error:', profileError);
            toast({ title: 'Profile Error', description: profileError.message, variant: 'destructive' });
            return;
          }

          toast({ title: '✅ Registration successful!', description: 'Welcome to CampusCare!' });
          navigate('/login');
        }

      } else {
        // Staff Registration
        const { data: approvedStaff, error: approvedError } = await supabase
          .from('approved_staff')
          .select('*')
          .eq('employee_id', form.employeeId)
          .single();
          
        if (approvedError || !approvedStaff) {
          toast({ title: '❌ Employee ID not found', description: 'Please make sure your ID is correct.', variant: 'destructive' });
          setLoading(false);
          return;
        }

        if (approvedStaff.email !== form.email) {
          toast({ title: '❌ Email does not match our records', variant: 'destructive' });
          setLoading(false);
          return;
        }

        const { data, error: authError } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
        });

        if (authError) {
          toast({ title: 'Auth Error', description: authError.message, variant: 'destructive' });
          setLoading(false);
          return;
        }

        if (data?.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              full_name: approvedStaff.full_name,
              email: form.email,
              department: approvedStaff.department,
              role: approvedStaff.role,
              employee_id: form.employeeId,
              designation: approvedStaff.role,
              phone: null,
              roll_number: null,
              year: null,
              hostel_or_dayscholar: null
            });

          if (profileError) {
            console.error('Profile error:', profileError);
            toast({ title: 'Profile Error', description: profileError.message, variant: 'destructive' });
            return;
          }

          toast({ title: '✅ Registration successful!', description: 'Welcome to CampusCare!' });
          navigate('/login');
        }
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast({ title: 'Unhandled Error', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg animate-scale-in">
        <div className="mb-8 text-center">
          <Link to="/" className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
            <img 
              src="https://res.cloudinary.com/dfmaeh4rj/image/upload/v1774198002/VIGNAN_nnlj9c.jpg"
              alt="CampusCare Logo"
              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
            />
            <div className="flex items-center">
              <span>Campus</span><span style={{color: '#3b82f6'}}>Care</span>
            </div>
          </Link>
          <p className="mt-2 text-muted-foreground">Create your account</p>
        </div>
        <div className="gradient-card rounded-xl border border-border p-8 shadow-card">
          <div className="mb-6 flex space-x-2 rounded-lg bg-muted p-1">
            <button
              onClick={() => setActiveTab('student')}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                activeTab === 'student' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted/80'
              }`}
            >
              I am a Student
            </button>
            <button
              onClick={() => setActiveTab('staff')}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                activeTab === 'staff' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted/80'
              }`}
            >
              I am a Staff
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'student' ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><Label>Name</Label><Input value={form.name} onChange={e => update('name', e.target.value)} placeholder="Enter your name" required className="mt-1" /></div>
                  <div><Label>Roll Number</Label><Input value={form.rollNo} onChange={e => update('rollNo', e.target.value)} onBlur={handleRollNoBlur} required className="mt-1" /></div>
                </div>
                <div><Label>College Email</Label><Input type="email" value={form.email} onChange={e => update('email', e.target.value)} required className="mt-1" /></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><Label>Department</Label><Input value={form.department} readOnly required className="mt-1 bg-muted/50" /></div>
                  <div><Label>Year</Label><Input value={form.year} readOnly required className="mt-1 bg-muted/50" /></div>
                </div>
                <div>
                  <Label>Hostel or Day Scholar</Label>
                  <Select onValueChange={v => update('hostel', v)} required>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hostel">Hostel</SelectItem>
                      <SelectItem value="Day Scholar">Day Scholar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><Label>Name</Label><Input value={form.name} onChange={e => update('name', e.target.value)} placeholder="Enter your name" required className="mt-1" /></div>
                  <div><Label>Employee ID</Label><Input value={form.employeeId} onChange={e => update('employeeId', e.target.value)} onBlur={handleEmployeeIdBlur} required className="mt-1" /></div>
                </div>
                <div><Label>College Email</Label><Input type="email" value={form.email} onChange={e => update('email', e.target.value)} required className="mt-1" /></div>
                <div><Label>Department</Label><Input value={form.department} readOnly required className="mt-1 bg-muted/50" /></div>
              </>
            )}
            
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Password</Label><Input type="password" value={form.password} onChange={e => update('password', e.target.value)} required className="mt-1" /></div>
              <div><Label>Confirm Password</Label><Input type="password" value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} required className="mt-1" /></div>
            </div>
            <Button type="submit" disabled={loading} className="w-full gradient-primary text-primary-foreground">
              {loading ? 'Registering...' : 'Create Account'}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="text-primary hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
