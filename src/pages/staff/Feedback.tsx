import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';

import { ErrorBoundary } from '@/App';

export default function StaffFeedback() {
  return (
    <ErrorBoundary>
      <StaffFeedbackContent />
    </ErrorBoundary>
  );
}

function StaffFeedbackContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role) {
      fetchFeedbacks();
    }
  }, [user]);

  const fetchFeedbacks = async () => {
    setLoading(true);
    let query = supabase.from('feedback').select(`*, profiles(full_name, roll_number)`);

    if (user?.role === 'hod') {
      query = query.in('assigned_to', ['hod']);
    } else if (user?.role === 'transport_head') {
      query = query.eq('assigned_to', 'transport_head');
    } else if (user?.role === 'library_head') {
      query = query.eq('assigned_to', 'library_head');
    } else if (user?.role === 'discipline') {
      // Discipline might see general feedback or have a specific rule, but the user prompt said "Add Feedback page to these sidebars: HOD, Transport Head, Library Head, Discipline". We can fetch general or all for discipline, or just assigned_to = discipline.
      query = query.eq('assigned_to', 'discipline');
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching feedbacks:', error);
      toast({ title: 'Error fetching feedback', description: error.message, variant: 'destructive' });
      setFeedbacks([]);
    } else if (data) {
      setFeedbacks(data || []);
    }

    
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Student Feedback</h1>
        <p className="text-muted-foreground mt-1">Review feedback and suggestions from students relevant to your department.</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : !feedbacks || feedbacks.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-dashed border-border text-muted-foreground">
          No feedback received yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbacks.map((f: any) => {
            if (!f) return null;
            const studentName = f?.profiles?.full_name || 'Anonymous Student';
            const rollNumber = f?.profiles?.roll_number ? ` (${f.profiles.roll_number})` : '';

            return (
              <Card key={f?.id || Math.random()} className="hover:shadow-md transition-shadow flex flex-col h-full">
                <CardHeader className="bg-muted/10 border-b border-border pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base font-medium flex items-center gap-2">
                        {studentName}{rollNumber}
                      </CardTitle>
                      <div className="text-xs text-muted-foreground mt-1">
                        {f?.created_at ? format(new Date(f.created_at), 'PPPp') : 'N/A'}
                      </div>
                    </div>
                    <Badge variant="secondary">{f?.department || 'N/A'}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 flex-grow">
                  <div className="bg-muted/30 p-4 rounded-lg text-sm h-full">
                    <p className="whitespace-pre-wrap">{f?.suggestion || 'No feedback provided'}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
