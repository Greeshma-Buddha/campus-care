import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { User, Mail, Building, BookOpen, Home } from 'lucide-react';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', department: user?.department || '', year: user?.year || '', hostel: user?.hostel || '' });

  const handleSave = () => {
    updateProfile(form);
    setEditing(false);
    toast({ title: 'Profile updated!' });
  };

  const fields = [
    { label: 'Full Name', key: 'name', icon: User },
    { label: 'Email', key: 'email', icon: Mail },
    { label: 'Department', key: 'department', icon: Building },
    { label: 'Year', key: 'year', icon: BookOpen },
    { label: 'Hostel', key: 'hostel', icon: Home },
  ];

  return (
    <div className="mx-auto max-w-2xl animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Profile</h1>
      <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-2xl font-bold text-primary">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">{user?.name}</p>
            <p className="text-sm text-muted-foreground">{user?.rollNo} · {user?.department}</p>
          </div>
        </div>
        <div className="space-y-4">
          {fields.map(f => (
            <div key={f.key} className="flex items-center gap-3">
              <f.icon className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground">{f.label}</Label>
                {editing ? (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  <Input value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className="mt-1" />
                ) : (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  <p className="text-sm text-foreground">{(form as any)[f.key]}</p>
                )}
              </div>
            </div>
          ))}
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-muted-foreground" />
            <div><Label className="text-xs text-muted-foreground">Roll Number</Label><p className="text-sm text-foreground">{user?.rollNo}</p></div>
          </div>
        </div>
        <div className="mt-6">
          {editing ? (
            <div className="flex gap-3"><Button onClick={handleSave} className="gradient-primary text-primary-foreground">Save</Button><Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button></div>
          ) : (
            <Button variant="outline" onClick={() => setEditing(true)}>Edit Profile</Button>
          )}
        </div>
      </div>

      <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Change Password</h2>
        <div className="space-y-3">
          <div><Label>Current Password</Label><Input type="password" className="mt-1" /></div>
          <div><Label>New Password</Label><Input type="password" className="mt-1" /></div>
          <div><Label>Confirm Password</Label><Input type="password" className="mt-1" /></div>
          <Button variant="outline" onClick={() => toast({ title: 'Password updated!' })}>Update Password</Button>
        </div>
      </div>

      <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Notification Preferences</h2>
        <div className="space-y-3">
          {['Email Notifications', 'Complaint Updates', 'Announcements', 'Leave Status Updates'].map(n => (
            <div key={n} className="flex items-center justify-between">
              <span className="text-sm text-foreground">{n}</span>
              <Switch defaultChecked />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
