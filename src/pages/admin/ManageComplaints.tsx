import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

export default function ManageComplaints() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [statusF, setStatusF] = useState('all');
  const [catF, setCatF] = useState('all');
  const [prioF, setPrioF] = useState('all');

  useEffect(() => {
    const fetchComplaints = async () => {
      // First, get all complaints
      const { data: cData } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });

      if (cData) {
        // Now fetch profiles to get student names. In a real app we'd do a join,
        // but since we only have student_id, we can fetch all profiles and map them.
        const { data: pData } = await supabase.from('profiles').select('id, full_name');

        const profileMap: Record<string, string> = {};
        if (pData) {
          pData.forEach(p => profileMap[p.id] = p.full_name);
        }

        const mapped = cData.map(c => ({
          ...c,
          student: profileMap[c.student_id] || 'Unknown Student',
          date: c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'
        }));
        setComplaints(mapped);
      }
    };
    fetchComplaints();
  }, []);

  const filtered = complaints.filter(c => {
    if (statusF !== 'all' && c.status !== statusF) return false;
    if (catF !== 'all' && c.category !== catF) return false;
    if (prioF !== 'all' && c.priority !== prioF) return false;
    return true;
  });

  return (
    <div className="animate-fade-in">
      <h1 className="mb-6 text-2xl font-bold text-foreground">Manage Complaints</h1>
      <div className="mb-4 flex flex-wrap gap-3">
        <Select onValueChange={setStatusF} defaultValue="all"><SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Status</SelectItem>{['Submitted', 'In Progress', 'Resolved', 'Closed'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
        <Select onValueChange={setCatF} defaultValue="all"><SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Categories</SelectItem>{['Transport', 'Teaching', 'Harassment', 'Ragging', 'Library'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
        <Select onValueChange={setPrioF} defaultValue="all"><SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Priority</SelectItem>{['Low', 'Medium', 'High', 'Critical'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="gradient-card rounded-xl border border-border shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left text-muted-foreground">
            <th className="px-4 py-3">ID</th><th className="px-4 py-3">Student</th><th className="px-4 py-3 hidden sm:table-cell">Title</th>
            <th className="px-4 py-3 hidden md:table-cell">Category</th><th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 hidden md:table-cell">Date</th><th className="px-4 py-3">Actions</th>
          </tr></thead>
          <tbody>{filtered.map(c => (
            <tr key={c.id} className="border-b border-border/50 hover:bg-accent/20 transition-colors">
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{c.id.substring(0, 8)}</td>
              <td className="px-4 py-3 text-foreground">{c.is_anonymous ? 'Anonymous' : c.student}</td>
              <td className="px-4 py-3 hidden sm:table-cell text-foreground">{c.title}</td>
              <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{c.category}</td>
              <td className="px-4 py-3"><PriorityBadge priority={c.priority} /></td>
              <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
              <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{c.date}</td>
              <td className="px-4 py-3"><Link to={`/admin/complaint/${c.id}`}><Button size="sm" variant="outline"><Settings className="mr-1 h-3 w-3" /> Manage</Button></Link></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
