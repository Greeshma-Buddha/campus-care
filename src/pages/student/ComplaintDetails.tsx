import { useParams, useNavigate } from 'react-router-dom';
import { StatusBadge, PriorityBadge, CategoryBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { ThumbsUp, CheckCircle, Clock, Send, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Textarea } from '@/components/ui/textarea';

const steps = ['Submitted', 'In Progress', 'Resolved'];

export default function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [upvotes, setUpvotes] = useState(0);
  const [hasRated, setHasRated] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    async function fetchDetails() {
      if (!id) return;

      const { data: cData, error } = await supabase
        .from('complaints')
        .select('*')
        .eq('id', id)
        .single();

      if (cData) {
        setComplaint(cData);
        setUpvotes(cData.upvote_count || 0);

        // Check if already rated
        const { data: rData } = await supabase
          .from('ratings')
          .select('id')
          .eq('complaint_id', id)
          .single();

        if (rData) setHasRated(true);
      }
      setLoading(false);
    }
    fetchDetails();
  }, [id]);

  if (loading) return <div className="text-center text-muted-foreground py-12 animate-pulse">Loading complaint...</div>;
  if (!complaint) return <div className="text-center text-muted-foreground py-12">Complaint not found.</div>;

  const statusStr = complaint.status === 'Closed' ? 'Resolved' : complaint.status;
  const stepIndex = steps.indexOf(statusStr) !== -1 ? steps.indexOf(statusStr) : 0;

  const submitRating = async () => {
    if (rating === 0) {
      toast({ title: 'Select a rating', description: 'Please select a star rating first.', variant: 'destructive' });
      return;
    }
    setSubmittingRating(true);

    // Map category to a simpler department name for UI (matches DepartmentRatings logic)
    let deptName = complaint.category;

    // Insert rating
    const { error } = await supabase.from('ratings').insert({
      complaint_id: id,
      student_id: user?.id,
      student_name: complaint.is_anonymous ? 'Anonymous' : user?.name,
      department: deptName,
      rating: rating,
      comment: comment
    });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Thank you!', description: 'Your rating has been submitted successfully.' });
      setHasRated(true);
    }
    setSubmittingRating(false);
  };

  return (
    <div className="mx-auto max-w-3xl animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-foreground">{complaint.title}</h1>

      <div className="gradient-card rounded-xl border border-border p-6 shadow-card space-y-4">
        <div className="flex flex-wrap gap-3">
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
          <CategoryBadge category={complaint.category} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <div><span className="text-muted-foreground">Location:</span> <span className="text-foreground ml-1">{complaint.location}</span></div>
          <div><span className="text-muted-foreground">Date:</span> <span className="text-foreground ml-1">{new Date(complaint.created_at).toLocaleDateString()}</span></div>
          <div><span className="text-muted-foreground">ID:</span> <span className="text-foreground ml-1 font-mono">{complaint.id.split('-')[0]}</span></div>
          {complaint.assigned_to && <div><span className="text-muted-foreground">Assigned to:</span> <span className="text-foreground ml-1">{complaint.assigned_to}</span></div>}
        </div>
        <p className="text-sm text-foreground">{complaint.description}</p>
        {complaint.is_anonymous && (
          <div className="rounded-lg bg-accent/50 p-3 text-sm">
            <span className="text-muted-foreground">Your tracking code: </span>
            <span className="font-mono font-semibold text-primary">{complaint.tracking_code || complaint.id.split('-')[0]}</span>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Status Timeline</h2>
        <div className="flex items-center gap-0">
          {steps.map((step, i) => (
            <div key={step} className="flex items-center flex-1">
              <div className="flex flex-col items-center relative z-10 w-full">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 bg-card ${i <= stepIndex ? 'border-primary bg-primary/20 text-primary' : 'border-border text-muted-foreground'}`}>
                  {i === 0 && <Send className="h-4 w-4" />}
                  {i === 1 && <Clock className="h-4 w-4" />}
                  {i === 2 && <CheckCircle className="h-4 w-4" />}
                </div>
                <span className={`mt-2 text-xs ${i <= stepIndex ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>{step}</span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 -ml-[50%] mr-[50%] h-0.5 relative z-0">
                  <div className={`absolute inset-0 w-[200%] ${i < stepIndex ? 'bg-primary' : 'bg-border'}`} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Remarks */}
      {complaint.remarks && (
        <div className="gradient-card rounded-xl border border-border p-6 shadow-card">
          <h2 className="mb-2 text-lg font-semibold text-foreground">Admin Remarks</h2>
          <p className="text-sm text-muted-foreground">{complaint.remarks}</p>
        </div>
      )}

      {/* Rating System Popup / Section for Resolved Complaints */}
      {statusStr === 'Resolved' && !hasRated && (
        <div className="gradient-card rounded-xl border border-primary/40 bg-primary/5 p-6 shadow-glow animate-fade-in">
          <h2 className="mb-2 text-lg font-semibold text-foreground flex items-center gap-2">
            <Star className="h-5 w-5 text-warning fill-warning" /> Rate Resolution
          </h2>
          <p className="text-sm text-muted-foreground mb-4">How satisfied are you with how your issue was handled by the {complaint.category} department?</p>

          <div className="flex items-center gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="focus:outline-none transition-transform hover:scale-110"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <Star
                  className={`h-8 w-8 ${star <= (hoverRating || rating)
                      ? 'fill-warning text-warning'
                      : 'fill-transparent text-muted-foreground'
                    } transition-colors`}
                />
              </button>
            ))}
          </div>

          <Textarea
            placeholder="Any comments regarding the resolution? (Optional)"
            className="mb-4 bg-background"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <Button onClick={submitRating} disabled={submittingRating || rating === 0} className="w-full gradient-primary">
            {submittingRating ? 'Submitting...' : 'Submit Rating'}
          </Button>
        </div>
      )}

      {hasRated && (
        <div className="gradient-card rounded-xl border border-success/40 bg-success/5 p-6 shadow-sm flex items-center gap-3">
          <CheckCircle className="h-6 w-6 text-success" />
          <div>
            <h3 className="font-semibold text-foreground">Thank you for your feedback!</h3>
            <p className="text-sm text-muted-foreground">Your rating helps us improve our campus services.</p>
          </div>
        </div>
      )}

      {/* Upvote & Actions */}
      <div className="flex items-center gap-4 mt-6">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Back
        </Button>
      </div>
    </div>
  );
}
