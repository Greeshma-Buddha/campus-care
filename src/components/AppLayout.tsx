import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, FileText, Send, FolderSearch, Megaphone, User, MessageSquare,
  ClipboardList, BarChart3, AlertTriangle, Shield, Bell, LogOut, Menu, X, ChevronLeft,
  CalendarDays, Star, Building2, Check, Globe, Flame
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';

const studentNav = [
  { title: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { title: 'Submit Complaint', path: '/submit-complaint', icon: Send },
  { title: 'My Complaints', path: '/my-complaints', icon: FileText },
  { title: 'View Complaints', path: '/view-complaints', icon: Globe },
  { title: '🔥 Most Upvoted Issues', path: '/most-upvoted', icon: Flame },
  { title: 'Leave Permission', path: '/leave-permission', icon: CalendarDays },
  { title: 'Lost & Found', path: '/lost-found', icon: FolderSearch },
  { title: 'Announcements', path: '/announcements', icon: Megaphone },
  { title: 'Dept Ratings', path: '/department/ratings', icon: Star },
  { title: 'Profile', path: '/profile', icon: User },
  { title: 'Feedback', path: '/feedback', icon: MessageSquare },
];

const disciplineNav = [
  { title: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { title: 'Submit Complaint', path: '/submit-complaint', icon: Send },
  { title: 'My Complaints', path: '/my-complaints', icon: FileText },
  { title: 'View Complaints', path: '/view-complaints', icon: Globe },
  { title: '🔥 Most Upvoted Issues', path: '/most-upvoted', icon: Flame },
  { title: 'Leave Permission', path: '/leave-permission', icon: CalendarDays },
  { title: 'Lost & Found', path: '/lost-found', icon: FolderSearch },
  { title: 'Announcements', path: '/announcements', icon: Megaphone },
  { title: 'Dept Ratings', path: '/department/ratings', icon: Star },
  { title: '🚨 Manage Cases', path: '/manage-cases', icon: Shield },
  { title: 'Profile', path: '/profile', icon: User },
  { title: 'Feedback', path: '/feedback', icon: MessageSquare },
];

const adminNav = [
  { title: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { title: 'Manage Complaints', path: '/admin/manage-complaints', icon: ClipboardList },
  { title: 'Leave Requests', path: '/admin/leave-requests', icon: CalendarDays },
  { title: 'Lost & Found', path: '/admin/lost-found', icon: FolderSearch },
  { title: 'Announcements', path: '/admin/announcements', icon: Megaphone },
  { title: 'View Complaints', path: '/staff/public-issues', icon: Globe },
  { title: 'Reports', path: '/admin/reports', icon: BarChart3 },
  { title: 'Dept Ratings', path: '/department/ratings', icon: Star },
  { title: 'Escalated', path: '/admin/escalated', icon: AlertTriangle },
  { title: 'SOS Alerts', path: '/admin/sos-alerts', icon: Shield },
];

const departmentNav = [
  { title: 'Dashboard', path: '/department/dashboard', icon: LayoutDashboard },
  { title: 'View Complaints', path: '/staff/public-issues', icon: Globe },
  { title: 'Dept Ratings', path: '/department/ratings', icon: Star },
];

const staffNav = [
  { title: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
  { title: 'Complaints Received', path: '/staff/complaints', icon: ClipboardList },
  { title: 'Requests Received', path: '/staff/requests', icon: CalendarDays },
  { title: 'View Complaints', path: '/staff/public-issues', icon: Globe },
  { title: '🔥 Most Upvoted Issues', path: '/staff/most-upvoted', icon: Flame },
  { title: 'Lost & Found', path: '/staff/lost-found', icon: FolderSearch },
  { title: 'Profile', path: '/staff/profile', icon: User },
  { title: 'Feedback', path: '/staff/feedback', icon: MessageSquare },
];

const hodNav = [
  { title: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
  { title: 'Manage Complaints', path: '/staff/complaints', icon: ClipboardList },
  { title: 'Leave Requests', path: '/staff/leave-requests', icon: CalendarDays },
  { title: 'Announcements', path: '/staff/announcements', icon: Megaphone },
  { title: 'View Complaints', path: '/staff/public-issues', icon: Globe },
  { title: '🔥 Most Upvoted Issues', path: '/staff/most-upvoted', icon: Flame },
  { title: 'Lost & Found', path: '/staff/lost-found', icon: FolderSearch },
  { title: 'Department Ratings', path: '/staff/ratings', icon: Star },
  { title: 'Profile', path: '/staff/profile', icon: User },
  { title: 'Feedback', path: '/staff/feedback', icon: MessageSquare },
];

const coordinatorNav = [
  { title: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
  { title: 'Leave Requests', path: '/staff/leave-requests', icon: CalendarDays },
  { title: 'Announcements', path: '/staff/announcements', icon: Megaphone },
  { title: 'View Complaints', path: '/staff/public-issues', icon: Globe },
  { title: '🔥 Most Upvoted Issues', path: '/staff/most-upvoted', icon: Flame },
  { title: 'Lost & Found', path: '/staff/lost-found', icon: FolderSearch },
  { title: 'Department Ratings', path: '/staff/ratings', icon: Star },
  { title: 'Profile', path: '/staff/profile', icon: User },
];

const transportNav = [
  { title: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
  { title: 'Manage Complaints', path: '/staff/complaints', icon: ClipboardList },
  { title: 'Announcements', path: '/staff/announcements', icon: Megaphone },
  { title: 'View Complaints', path: '/staff/public-issues', icon: Globe },
  { title: '🔥 Most Upvoted Issues', path: '/staff/most-upvoted', icon: Flame },
  { title: 'Lost & Found', path: '/staff/lost-found', icon: FolderSearch },
  { title: 'Department Ratings', path: '/staff/ratings', icon: Star },
  { title: 'Feedback', path: '/staff/feedback', icon: MessageSquare },
  { title: 'Profile', path: '/staff/profile', icon: User },
];

const libraryNav = [
  { title: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
  { title: 'Manage Complaints', path: '/staff/complaints', icon: ClipboardList },
  { title: 'Announcements', path: '/staff/announcements', icon: Megaphone },
  { title: 'View Complaints', path: '/staff/public-issues', icon: Globe },
  { title: '🔥 Most Upvoted Issues', path: '/staff/most-upvoted', icon: Flame },
  { title: 'Lost & Found', path: '/staff/lost-found', icon: FolderSearch },
  { title: 'Department Ratings', path: '/staff/ratings', icon: Star },
  { title: 'Feedback', path: '/staff/feedback', icon: MessageSquare },
  { title: 'Profile', path: '/staff/profile', icon: User },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      const twoDaysAgo = new Date(
        Date.now() - 2 * 24 * 60 * 60 * 1000
      ).toISOString()

      const { data: notifications } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', twoDaysAgo)
        .order('created_at', { ascending: false })
        .limit(5)

      setNotifications(notifications || [])
      if (notifications) {
        setUnreadNotifications(notifications.filter(n => !n.is_read).length)
      }
    };
    fetchNotifications();

    const channel = supabase
      .channel('layout-notifications')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => {
        fetchNotifications();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const navItems = user?.role === 'student' ? studentNav :
    user?.role === 'discipline' ? disciplineNav :
    user?.role === 'coordinator' ? coordinatorNav :
    user?.role === 'transport_head' ? transportNav :
    user?.role === 'library_head' ? libraryNav :
    user?.role === 'department' ? departmentNav :
      user?.role === 'admin' ? adminNav :
        user?.role === 'hod' ? hodNav : staffNav;
  const roleBadge = user?.role === 'student' ? 'Student' : user?.role === 'discipline' ? 'DC Member' : user?.role === 'coordinator' ? 'Coordinator' : user?.role === 'transport_head' ? 'Transport Head' : user?.role === 'library_head' ? 'Library Head' : user?.role === 'admin' ? 'Admin' : user?.role === 'department' ? 'Department' : user?.role === 'hod' ? 'HOD' : 'Staff';

  const handleLogout = () => { logout(); navigate('/'); };

  const markAsRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    setUnreadNotifications(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile overlay */}
      {mobileOpen && <div className="fixed inset-0 z-40 bg-background/80 md:hidden" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar */}
      <aside className={cn(
        'fixed z-50 h-full flex-shrink-0 border-r border-sidebar-border bg-sidebar transition-all duration-300 md:relative',
        sidebarOpen ? 'w-64' : 'w-16',
        mobileOpen ? 'left-0' : '-left-64 md:left-0'
      )}>
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
          {sidebarOpen && (
            <Link to="/" className="text-lg font-bold text-foreground flex items-center gap-2">
              <img 
                src="https://res.cloudinary.com/dfmaeh4rj/image/upload/v1774198002/VIGNAN_nnlj9c.jpg"
                alt="CampusCare Logo"
                style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div className="flex items-center">
                <span>Campus</span><span style={{color: '#3b82f6'}}>Care</span>
              </div>
            </Link>
          )}
          <button onClick={() => { setSidebarOpen(!sidebarOpen); setMobileOpen(false); }} className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground">
            <ChevronLeft className={cn('h-5 w-5 transition-transform', !sidebarOpen && 'rotate-180')} />
          </button>
        </div>
        <nav className="flex flex-col gap-1 p-2 mt-2">
          {navItems.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  active ? 'bg-primary/15 text-primary' : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  !sidebarOpen && 'justify-center px-2'
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {sidebarOpen && <span>{item.title}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
          <button className="md:hidden rounded p-1 text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <button className="relative rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground">
                  <Bell className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                      {unreadNotifications}
                    </span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <h4 className="font-semibold text-sm">Notifications</h4>
                  <span className="text-xs text-muted-foreground bg-accent px-2 py-0.5 rounded-full">{unreadNotifications} unread</span>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No new notifications
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      {notifications.map(n => (
                        <div key={n.id} 
                             onClick={() => !n.is_read && markAsRead(n.id)}
                             className={cn(
                          "flex flex-col gap-1 p-4 border-b last:border-0 transition-colors hover:bg-accent/40",
                          !n.is_read ? "bg-primary/5 cursor-pointer" : "cursor-default"
                        )}>
                          <div className="flex items-start justify-between gap-2">
                            <span className={cn("font-medium text-sm", !n.is_read ? "text-foreground" : "text-muted-foreground")}>{n.title || 'Notification'}</span>
                            {!n.is_read && (
                              <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1.5" title="Unread" />
                            )}
                          </div>
                          <p className={cn("text-xs leading-relaxed", !n.is_read ? "text-muted-foreground font-medium" : "text-muted-foreground/70")}>{n.message}</p>
                          <span className="text-[10px] text-muted-foreground/60 mt-1">{format(new Date(n.created_at), 'dd MMM yyyy, p')}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-sm font-medium text-foreground">{user?.name}</span>
              <span className="rounded-full bg-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">{roleBadge}</span>
            </div>
            <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
