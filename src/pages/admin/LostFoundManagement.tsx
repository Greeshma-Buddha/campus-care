import { useState } from 'react';
import { initialLostFound, LostFoundItem } from '@/data/mockData';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Trash2 } from 'lucide-react';

export default function LostFoundManagement() {
  const [items, setItems] = useState<LostFoundItem[]>(initialLostFound);
  const { toast } = useToast();

  const verify = (id: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, verified: true } : i));
    toast({ title: 'Item verified!' });
  };

  const remove = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    toast({ title: 'Post removed.' });
  };

  return (
    <div className="animate-fade-in">
      <h1 className="mb-6 text-2xl font-bold text-foreground">Lost & Found Management</h1>
      <div className="gradient-card rounded-xl border border-border shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left text-muted-foreground">
            <th className="px-4 py-3">Type</th><th className="px-4 py-3">Item</th><th className="px-4 py-3 hidden sm:table-cell">Location</th>
            <th className="px-4 py-3 hidden md:table-cell">Date</th><th className="px-4 py-3">Verified</th><th className="px-4 py-3">Actions</th>
          </tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id} className="border-b border-border/50 hover:bg-accent/20 transition-colors">
              <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${i.type === 'lost' ? 'bg-destructive/20 text-destructive' : 'bg-success/20 text-success'}`}>{i.type}</span></td>
              <td className="px-4 py-3 text-foreground">{i.itemName}</td>
              <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{i.location}</td>
              <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{i.date}</td>
              <td className="px-4 py-3">{i.verified ? <StatusBadge status="Approved" /> : <StatusBadge status="Pending" />}</td>
              <td className="px-4 py-3 flex gap-1">
                {!i.verified && <Button size="sm" variant="outline" onClick={() => verify(i.id)}><CheckCircle className="h-3 w-3 mr-1" /> Verify</Button>}
                <Button size="sm" variant="outline" className="text-destructive" onClick={() => remove(i.id)}><Trash2 className="h-3 w-3" /></Button>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
