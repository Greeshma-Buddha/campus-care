import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleLoginLoad = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await supabase.auth.signOut({ scope: 'global' });
        localStorage.clear();
        sessionStorage.clear();
      }
    };
    handleLoginLoad();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // First clear any existing cache to be safe before new login
    localStorage.clear();
    sessionStorage.clear();
    
    const result = await login(email, password);
    
    if (result.success) {
      // Fetch fresh profile explicitly on login to ensure we route correctly
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
          
        if (profile) {
          toast({ title: `Hi ${profile.full_name || 'Student'}! 👋 Welcome to CampusCare` });
          setIsSubmitting(false);
          
          // Force navigate based on fresh profile role
          if (profile.role === 'student' || profile.role === 'discipline') navigate('/dashboard');
          else if (profile.role === 'admin') navigate('/admin/dashboard');
          else navigate('/staff/dashboard');
          return;
        }
      }
      
      toast({ title: `Welcome to CampusCare` });
      setIsSubmitting(false);
    } else {
      toast({ title: '❌ Invalid email or password.', variant: 'destructive' });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md animate-scale-in">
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
          <p className="mt-2 text-muted-foreground">Sign in to your account</p>
        </div>
        <div className="gradient-card rounded-xl border border-border p-8 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required className="mt-1" />
            </div>
            <Button type="submit" disabled={isSubmitting || loading} className="w-full gradient-primary text-primary-foreground">
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Don't have an account? <Link to="/register" className="text-primary hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
