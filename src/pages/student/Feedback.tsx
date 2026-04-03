import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

export default function StudentFeedback() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [department, setDepartment] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!department) {
      toast({ title: 'Please select a department', variant: 'destructive' });
      return;
    }
    if (!suggestion.trim()) {
      toast({ title: 'Please write a suggestion', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);

    const assignedTo = 
      department === 'Transport' ? 'transport_head' :
      department === 'Library' ? 'library_head' :
      department === 'Teaching' ? 'hod' : 'hod';

    const { error } = await supabase.from('feedback').insert({
      student_id: user?.id,
      department: department,
      suggestion: suggestion,
      assigned_to: assignedTo
    });

    setIsSubmitting(false);

    if (error) {
      console.error('Feedback submission error:', error);
      toast({ title: 'Failed to submit feedback', description: error.message, variant: 'destructive' });
      return;
    }

    toast({ title: '✅ Feedback submitted successfully!' });
    setDepartment('');
    setSuggestion('');
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Submit Feedback</h1>
        <p className="text-muted-foreground mt-1">Share your thoughts and suggestions to help improve the campus.</p>
      </div>

      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="bg-muted/10 border-b border-border">
          <CardTitle className="text-xl">Feedback Form</CardTitle>
          <CardDescription>Select the relevant department and write your suggestion.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Department
              </label>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Transport">Transport</SelectItem>
                  <SelectItem value="Library">Library</SelectItem>
                  <SelectItem value="Teaching">Teaching</SelectItem>
                  <SelectItem value="General">General</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Suggestion
              </label>
              <Textarea 
                placeholder="Write your suggestion here..." 
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                className="min-h-[150px] resize-y"
              />
            </div>

            <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
