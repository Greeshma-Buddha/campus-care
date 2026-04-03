import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Calendar, Search, Package } from 'lucide-react';

export default function LostFound() {
  const { user } = useAuth();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    const { data } = await supabase
      .from('lost_and_found')
      .select('*, profiles(full_name, role, roll_number, department, employee_id)')
      .order('created_at', { ascending: false });
    
    if (data) setItems(data);
  };

  const handleAction = async (item: any) => {
    if (item.status === 'Claimed') return;
    
    // Send notification
    if (item.reported_by && user) {
      const senderName = user.name || 'Someone';
      let message = '';
      if (item.type === 'found') {
        message = `${senderName} is claiming this item: ${item.item_name}. Please coordinate with them.`;
      } else {
        message = `${senderName} may have found your lost item: ${item.item_name}. Please coordinate with them.`;
      }
      
      await supabase.from('notifications').insert({
        user_id: item.reported_by,
        type: 'general',
        title: item.type === 'found' ? 'Item Claimed!' : 'Item Found!',
        message: message,
      });
    }

    const { error } = await supabase
      .from('lost_and_found')
      .update({ status: 'Claimed' })
      .eq('id', item.id);
      
    if (error) {
      toast({ title: 'Error updating status', description: error.message, variant: 'destructive' });
      return;
    }
    
    toast({ title: 'Notification sent and marked as claimed!' });
    fetchItems();
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ItemCard = ({ item }: { item: any }) => (
    <div className="gradient-card bg-card rounded-xl border border-border p-5 shadow-card animate-scale-in">
      <div className="mb-3 flex h-40 items-center justify-center rounded-lg bg-muted/30 overflow-hidden">
        {item.image_url ? (
          <img src={item.image_url} alt={item.item_name} className="h-full w-full object-cover" />
        ) : (
          <Package className="h-12 w-12 text-muted-foreground" />
        )}
      </div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-foreground text-lg truncate pr-2">{item.item_name}</h3>
        <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
          item.status === 'Active' 
            ? 'bg-primary/20 text-primary' 
            : 'bg-green-500/20 text-green-500'
        }`}>
          {item.status || 'Active'}
        </span>
      </div>
      <p className="mb-4 text-sm text-foreground/80 line-clamp-2">{item.description}</p>
      
      <div className="flex flex-col gap-2 text-xs text-muted-foreground mb-4 bg-muted/30 p-3 rounded-lg">
        <span className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary" />{item.location}</span>
        <span className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-primary" />{item.date_reported}</span>
      </div>
      
      <div className="mt-2 mb-4 pt-3 border-t border-border">
        <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
          Contact {item.type === 'lost' ? 'Owner' : 'Finder'}
        </h4>
        <p className="text-sm font-medium text-foreground">{item.profiles?.full_name || 'Unknown'}</p>
        {item.profiles?.role === 'student' ? (
          <p className="text-xs text-muted-foreground">Roll No: {item.profiles?.roll_number || 'N/A'}</p>
        ) : (
          <p className="text-xs text-muted-foreground capitalize">Role: {item.profiles?.role?.replace('_', ' ') || 'Staff'}</p>
        )}
        <p className="text-xs text-muted-foreground">Department: {item.profiles?.department || 'N/A'}</p>
      </div>
      
      {item.status !== 'Claimed' && (
        <Button 
          size="sm" 
          className={`w-full ${item.type === 'lost' ? 'bg-primary/20 hover:bg-primary/30 text-primary' : 'bg-primary text-primary-foreground'}`}
          onClick={() => handleAction(item)}
        >
          {item.type === 'lost' ? 'I Found This!' : 'This is Mine!'}
        </Button>
      )}
    </div>
  );

  const ReportModal = ({ type }: { type: 'lost' | 'found' }) => {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      
      const formData = new FormData(e.currentTarget);
      const itemName = formData.get('itemName') as string;
      const description = formData.get('description') as string;
      const location = formData.get('location') as string;
      // Date input value format is typically YYYY-MM-DD which is ready for PG date
      const dateReported = formData.get('dateReported') as string;
      
      const { error } = await supabase
        .from('lost_and_found')
        .insert({
          type,
          item_name: itemName,
          description,
          location,
          date_reported: dateReported,
          reported_by: user?.id,
          status: 'Active'
        });

      setLoading(false);

      if (error) {
        toast({ title: 'Error reporting item', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: `${type === 'lost' ? 'Lost' : 'Found'} item reported successfully!` });
        setOpen(false);
        fetchItems();
      }
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant={type === 'lost' ? 'destructive' : 'default'} className="shadow-sm">
            <Search className="mr-2 h-4 w-4" /> Report {type === 'lost' ? 'Lost' : 'Found'} Item
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-card sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl">Report {type === 'lost' ? 'Lost' : 'Found'} Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="itemName">Item Name</Label>
              <Input id="itemName" name="itemName" placeholder="E.g., Blue Water Bottle" required />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Provide detailed description..." className="resize-none" rows={3} required />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" placeholder={`Where was it ${type === 'lost' ? 'lost' : 'found'}?`} required />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="dateReported">Date {type === 'lost' ? 'Lost' : 'Found'}</Label>
              <Input id="dateReported" name="dateReported" type="date" required />
            </div>
            
            <div className="space-y-1.5">
              <Label>Upload Photo (Optional)</Label>
              <div className="mt-1 rounded-lg border-2 border-dashed border-muted p-6 text-center text-sm text-muted-foreground hover:bg-muted/10 transition-colors cursor-pointer">
                Select an image file
              </div>
            </div>
            
            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Report'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="animate-fade-in max-w-6xl mx-auto pb-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Lost & Found</h1>
          <p className="text-muted-foreground mt-1 text-sm">Report and track lost items around the campus.</p>
        </div>
        <div className="flex gap-3">
          <ReportModal type="lost" />
          <ReportModal type="found" />
        </div>
      </div>
      
      <Tabs defaultValue="lost" className="w-full">
        <TabsList className="mb-6 w-full sm:w-auto h-12 p-1 bg-muted/50">
          <TabsTrigger value="lost" className="flex-1 sm:w-40 text-base">Lost Items</TabsTrigger>
          <TabsTrigger value="found" className="flex-1 sm:w-40 text-base">Found Items</TabsTrigger>
        </TabsList>
        
        <TabsContent value="lost" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
          {items.filter(i => i.type === 'lost').length === 0 ? (
            <div className="py-20 text-center rounded-xl border border-dashed border-border bg-card/50">
              <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground text-lg">No lost items reported yet.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.filter(i => i.type === 'lost').map(i => <ItemCard key={i.id} item={i} />)}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="found" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
          {items.filter(i => i.type === 'found').length === 0 ? (
            <div className="py-20 text-center rounded-xl border border-dashed border-border bg-card/50">
              <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground text-lg">No found items reported yet.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.filter(i => i.type === 'found').map(i => <ItemCard key={i.id} item={i} />)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
