import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect, useRef } from 'react';
import {
  Shield, FileText, CalendarDays, CheckCircle, Users, TrendingUp, ArrowRight,
  AlertTriangle, Search, Bell, MessageSquare, Star, BarChart3, MapPin,
  Clock, Eye, ThumbsUp, Megaphone, Lock, ChevronDown, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';



const campusImages = [
  { src: 'https://res.cloudinary.com/dfmaeh4rj/image/upload/v1772966990/WhatsApp_Image_2026-03-08_at_4.05.52_PM_lqzlrh.jpg', label: 'Library', alt: 'Library' },
  { src: 'https://res.cloudinary.com/dfmaeh4rj/image/upload/v1772967043/WhatsApp_Image_2026-03-08_at_4.05.32_PM_pqrh7l.jpg', label: 'Dharithri Block', alt: 'Dharithri Block' },
  { src: 'https://res.cloudinary.com/dfmaeh4rj/image/upload/v1772967062/WhatsApp_Image_2026-03-08_at_4.05.53_PM_prpzwf.jpg', label: 'Canteen', alt: 'Canteen' },
  { src: 'https://res.cloudinary.com/dfmaeh4rj/image/upload/v1772967072/WhatsApp_Image_2026-03-08_at_4.05.53_PM_1_rn8gta.jpg', label: 'Pharmacy Block', alt: 'Pharmacy Block' },
  { src: 'https://res.cloudinary.com/dfmaeh4rj/image/upload/v1772967082/WhatsApp_Image_2026-03-08_at_4.05.53_PM_2_itywy4.jpg', label: 'Main Block', alt: 'Main Block' },
  { src: 'https://res.cloudinary.com/dfmaeh4rj/image/upload/v1772967094/WhatsApp_Image_2026-03-08_at_4.12.30_PM_gzyd8n.jpg', label: 'Ground', alt: 'Ground' },
];

const allFeatures = [
  {
    icon: FileText, title: 'Submit Complaints', color: 'text-primary',
    desc: 'Report any campus issue instantly and track it in real time',
    details: ['5 categories: Transport, Teaching, Harassment, Ragging, Library', 'Photo upload for evidence', 'Anonymous submission toggle']
  },
  {
    icon: Eye, title: 'Track Resolution', color: 'text-info',
    desc: 'Follow your complaint status with full transparency',
    details: ['Status flow: Submitted → In Progress → Resolved → Closed', 'Admin remarks visible to students', 'Color-coded badges']
  },
  {
    icon: CalendarDays, title: 'Request Campus Leave', color: 'text-warning',
    desc: 'Generate official leave letters in one click and send to your coordinator',
    details: ['Pre-filled student details', 'Auto-generated formal letter preview', 'Track approval status']
  },
  {
    icon: AlertTriangle, title: 'SOS Emergency Alert', color: 'text-critical',
    desc: 'Instantly alert campus security with your location in one tap',
    details: ['Big red SOS button', 'Instant alert to security and warden', 'Student location logged']
  },
  {
    icon: MapPin, title: 'Campus Heatmap', color: 'text-primary',
    desc: 'See live complaint hotspots across your campus',
    details: ['Color-coded complaint density', 'Identify recurring issues by area', 'Interactive map view']
  },
  {
    icon: ThumbsUp, title: 'AI Powered', color: 'text-success',
    desc: 'Smart complaint categorization and sentiment detection',
    details: ['Auto-categories based on description text', 'Priority auto-assigned based on urgency', 'Sentiment analysis for quicker response']
  }
];

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasAnimated.current) {
        hasAnimated.current = true;
        let start = 0;
        const duration = 2000;
        const step = (timestamp: number) => {
          if (!start) start = timestamp;
          const progress = Math.min((timestamp - start) / duration, 1);
          setCount(Math.floor(progress * target));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

export default function Home() {
  const { user } = useAuth();
  const [expandedFeature, setExpandedFeature] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [stats, setStats] = useState({
    resolved: 1200,
    resolutionRate: 95,
    students: 3000,
    healthScore: 78,
    statusText: 'Improving',
    loading: true
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const { count: resolved } = await supabase
          .from('complaints')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'Resolved');

        const { count: total } = await supabase
          .from('complaints')
          .select('*', { count: 'exact', head: true });

        const resCount = resolved || 0;
        const totCount = total || 0;
        const resolutionRate = totCount > 0 ? Math.round((resCount / totCount) * 100) : 0;

        const { count: students } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'student');

        const healthScore = Math.min(100, Math.round(40 + (resolutionRate * 0.6)));
        
        let statusText = 'Stable';
        if (healthScore > 70) statusText = 'Improving';
        else if (healthScore < 40) statusText = 'Needs Attention';

        setStats({
          resolved: resCount,
          resolutionRate,
          students: students || 0,
          healthScore,
          statusText,
          loading: false
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    }
    fetchStats();
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 flex items-center justify-between px-6 py-4 ${scrolled ? 'bg-background/95 backdrop-blur-md border-b border-border shadow-md' : 'glass'}`}>
        <span className="text-xl font-bold text-foreground flex items-center gap-2">
          <img 
            src="https://res.cloudinary.com/dfmaeh4rj/image/upload/v1774198002/VIGNAN_nnlj9c.jpg"
            alt="CampusCare Logo"
            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <div className="flex items-center">
            <span>Campus</span><span style={{color: '#3b82f6'}}>Care</span>
          </div>
        </span>
        <div className="flex items-center gap-2">
          <a href="#features" className="hidden md:inline-block text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2">Features</a>
          <a href="#campus" className="hidden md:inline-block text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2">Campus</a>
          <a href="#how-it-works" className="hidden md:inline-block text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2">How It Works</a>
          <a href="#faq" className="hidden md:inline-block text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2">FAQ</a>
          <div className="flex gap-2 ml-2">
            <Link to="/login"><Button variant="outline" size="sm" className="glass hover:bg-white/10">Login</Button></Link>
            <Link to="/register"><Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">Register</Button></Link>
          </div>
        </div>
      </nav>

      {/* Hero with campus image background */}
      <section className="relative overflow-hidden min-h-screen flex items-center justify-center">
        {/* Fixed cinematic background */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url('https://res.cloudinary.com/dfmaeh4rj/image/upload/v1772966268/WhatsApp_Image_2026-03-08_at_4.05.39_PM_dxfnhi.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            filter: 'contrast(1.15) saturate(1.3) brightness(1.05)'
          }}
        />
        <div className="absolute inset-0 vignette-overlay" style={{ background: 'rgba(0,0,0,0.45)' }} />

        <div className="relative z-10 px-6 py-32 text-center w-full max-w-5xl mx-auto">
          <div className="animate-fade-in mb-8">
            <span className="inline-block rounded-full border border-primary/30 glass px-4 py-1.5 text-xs font-medium text-foreground tracking-wider uppercase shadow-glow">
              Welcome to the Future
            </span>
          </div>
          <h1 className="animate-fade-in text-5xl font-bold text-white md:text-8xl leading-tight tracking-tight drop-shadow-2xl font-heading">
            Your Campus.<br />Your Voice.
          </h1>
          <p
            className="animate-fade-in mt-4 font-sans tracking-widest uppercase"
            style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}
          >
            CampusCare: An Integrated Web Portal for Student Grievance Redressal and Campus Services
          </p>

          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4 animate-fade-in">
            <Link to="/register">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-glow h-14 px-8 text-lg rounded-full">
                Get Started
              </Button>
            </Link>
            <a href="#features">
              <Button size="lg" variant="outline" className="glass h-14 px-8 text-lg rounded-full hover:bg-background/40">
                Learn More
              </Button>
            </a>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce opacity-70">
            <span className="text-xs text-background/80 font-semibold mb-2 tracking-widest uppercase px-3 py-1 bg-foreground/90 rounded-full">Scroll</span>
            <ChevronDown className="h-6 w-6 text-foreground" />
          </div>
        </div>
      </section>

      {/* 4K Image Gallery Layout */}
      <section id="campus" className="px-6 py-24 bg-background">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground text-center mb-16 font-heading">Our Campus</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {campusImages.map((img, i) => (
              <div
                key={i}
                className="group relative rounded-xl overflow-hidden shadow-card transition-all duration-300 border-2 border-border/40 hover:border-white/60 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-[280px] cinematic-img transition-transform duration-700 group-hover:scale-105"
                  style={{ objectFit: 'cover', objectPosition: 'center', filter: 'contrast(1.1) saturate(1.2) brightness(1.05)' }}
                  loading="lazy"
                />
                <div
                  className="absolute bottom-0 left-0 right-0 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300"
                  style={{ padding: '12px 16px', background: 'linear-gradient(transparent, rgba(0,0,0,0.75))' }}
                >
                  <p className="text-white font-semibold drop-shadow" style={{ fontSize: '0.95rem' }}>{img.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cinematic Features Section (Bento Grid) */}
      <section id="features" className="px-6 py-24 relative border-t border-border" style={{ backgroundColor: '#0a0e1a' }}>
        {/* Glow behind features */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="mx-auto max-w-6xl relative z-10">
          <div className="text-center mb-16 animate-in slide-in-from-bottom-6 fade-in duration-700 ease-out">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 font-heading">Everything You Need</h2>
            <p className="text-lg text-white/60 font-sans max-w-2xl mx-auto animate-in slide-in-from-bottom-4 fade-in duration-700 delay-150 fill-mode-both">Powerful features designed for students and administrators</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* ROW 1 */}
            {/* Card 1 (Big - spans 2 columns) */}
            <div className={`md:col-span-2 group relative overflow-hidden rounded-[16px] p-6 transition-all duration-300 hover:-translate-y-[6px] border border-white/10 hover:border-blue-500/25 bg-white/[0.03] backdrop-blur-md flex flex-col justify-between hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both`} style={{ animationDelay: '100ms' }}>
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-blue-500/10 rounded-xl transition-transform duration-200 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                    <span className="text-2xl">📢</span>
                  </div>
                  <h3 className="text-xl font-bold text-white font-heading">Submit Complaints</h3>
                </div>
                <p className="text-white/50 text-sm max-w-md">Report any campus issue instantly with photo proof, category, priority and location tagging.</p>
              </div>

              {/* Badges Design replacing Mock UI */}
              <div className="mt-8 flex gap-3 flex-wrap opacity-90 group-hover:opacity-100 transition-opacity">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
                  📍 Transport
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                  🔴 High
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/70 text-xs font-medium">
                  📷 Proof
                </span>
              </div>
            </div>

            {/* Card 2 (Tall - 1 column) */}
            <div className={`group relative overflow-hidden rounded-[16px] p-6 transition-all duration-300 hover:-translate-y-[6px] border border-white/10 hover:border-green-500/25 bg-white/[0.03] backdrop-blur-md flex flex-col hover:shadow-[0_0_20px_rgba(34,197,94,0.3)] animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both`} style={{ animationDelay: '200ms' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-green-500/10 rounded-xl transition-transform duration-200 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                  <span className="text-2xl">🔍</span>
                </div>
                <h3 className="text-xl font-bold text-white font-heading">Track Resolution</h3>
              </div>
              <p className="text-white/50 text-sm mb-8">Follow your complaint status in real time with full transparency.</p>

              <div className="mt-auto flex flex-col gap-6 relative before:absolute before:inset-y-0 before:left-3 before:-translate-x-px before:border-l-2 before:border-white/10 opacity-90 group-hover:opacity-100 transition-opacity pl-1">
                <div className="relative flex items-center gap-4">
                  <div className="min-w-6 min-h-6 rounded-full bg-green-500 flex items-center justify-center text-[10px] text-white z-10 shadow-[0_0_10px_rgba(34,197,94,0.5)]">✓</div>
                  <div className="flex flex-col"><span className="text-sm font-medium text-white">Submitted</span></div>
                </div>
                <div className="relative flex items-center gap-4">
                  <div className="min-w-6 min-h-6 rounded-full bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center z-10 relative">
                    <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping"></div>
                    <div className="w-2 h-2 rounded-full bg-blue-500 relative z-10"></div>
                  </div>
                  <div className="flex flex-col"><span className="text-sm font-medium text-white shadow-glow">In Progress</span></div>
                </div>
                <div className="relative flex items-center gap-4">
                  <div className="min-w-6 min-h-6 rounded-full bg-black/40 border-2 border-white/10 flex items-center justify-center z-10"></div>
                  <div className="flex flex-col"><span className="text-sm font-medium text-white/30">Resolved</span></div>
                </div>
              </div>
            </div>

            {/* ROW 2 */}
            {/* Card 3 (Small) */}
            <div className={`group relative overflow-hidden rounded-[16px] p-6 transition-all duration-300 hover:-translate-y-[6px] border border-white/10 hover:border-red-500/25 bg-white/[0.03] backdrop-blur-md hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both`} style={{ animationDelay: '300ms' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-3 bg-red-500/10 rounded-xl transition-transform duration-200 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                  <span className="text-2xl">🆘</span>
                </div>
                <h3 className="text-xl font-bold text-white font-heading">SOS Emergency</h3>
              </div>
              <p className="text-white/50 text-sm">Instantly alert campus security with one tap.</p>
            </div>

            {/* Card 4 (Medium) */}
            <div className={`group relative overflow-hidden rounded-[16px] p-6 transition-all duration-300 hover:-translate-y-[6px] border border-white/10 hover:border-orange-500/25 bg-white/[0.03] backdrop-blur-md hover:shadow-[0_0_20px_rgba(249,115,22,0.3)] animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both`} style={{ animationDelay: '400ms' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-3 bg-orange-500/10 rounded-xl transition-transform duration-200 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(249,115,22,0.3)]">
                  <span className="text-2xl">📄</span>
                </div>
                <h3 className="text-xl font-bold text-white font-heading">Campus Leave</h3>
              </div>
              <p className="text-white/50 text-sm">Generate official leave letters in one click and send to your coordinator.</p>
            </div>

            {/* Card 5 (Small) */}
            <div className={`group relative overflow-hidden rounded-[16px] p-6 transition-all duration-300 hover:-translate-y-[6px] border border-white/10 hover:border-purple-500/25 bg-white/[0.03] backdrop-blur-md hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both`} style={{ animationDelay: '500ms' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-3 bg-purple-500/10 rounded-xl transition-transform duration-200 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]">
                  <span className="text-2xl">👍</span>
                </div>
                <h3 className="text-xl font-bold text-white font-heading">Upvote Issues</h3>
              </div>
              <p className="text-white/50 text-sm">Support complaints you face too. 10+ upvotes = auto escalation.</p>
            </div>

            {/* ROW 3 */}
            {/* Card 6 (Wide - spans 3 columns) */}
            <div className={`md:col-span-3 group relative overflow-hidden rounded-[16px] p-6 transition-all duration-300 hover:-translate-y-[6px] border border-white/10 hover:border-cyan-500/25 bg-white/[0.03] backdrop-blur-md flex flex-col md:flex-row gap-8 items-center hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both`} style={{ animationDelay: '600ms' }}>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-cyan-500/10 rounded-xl transition-transform duration-200 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                    <span className="text-2xl">🗺️</span>
                  </div>
                  <h3 className="text-xl font-bold text-white font-heading">Campus Heatmap & Analytics</h3>
                </div>
                <p className="text-white/50 text-sm">Live visual map showing complaint hotspots across your campus with real time analytics and resolution statistics.</p>
              </div>

              <div className="flex-1 w-full max-w-sm mt-4 md:mt-0">
                <div className="grid grid-cols-6 grid-rows-3 gap-1 p-3 bg-black/40 rounded-xl border border-white/5 opacity-80 group-hover:opacity-100 transition-opacity">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <div
                      key={i}
                      className={`rounded-[4px] h-8 transition-colors duration-500 ${[2, 5, 8, 12, 14].includes(i) ? 'bg-red-500/80 animate-pulse' :
                          [1, 7, 10].includes(i) ? 'bg-orange-500/80 animate-pulse' :
                            [4].includes(i) ? 'bg-yellow-500/80 animate-pulse' :
                              'bg-white/5 group-hover:bg-cyan-500/20'
                        }`}
                      style={{ animationDuration: `${2 + (i % 3)}s` }}
                    ></div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Stats with animated counters */}
      <section className="bg-gradient-to-r from-background via-primary/10 to-background border-t border-b border-border/50 px-6 py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-background/50 backdrop-blur-3xl" />
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4 text-center relative z-10">
          {[
            { icon: CheckCircle, val: stats.resolved, suffix: '', label: 'Complaints Resolved', color: 'text-success' },
            { icon: Shield, val: stats.resolutionRate, suffix: '%', label: 'Resolution Rate', color: 'text-primary' },
            { icon: Users, val: stats.students, suffix: '', label: 'Active Students', color: 'text-info' },
            { icon: Clock, val: 48, suffix: 'h', label: 'Avg Resolution Time', color: 'text-warning' },
          ].map((s, i) => (
            <div key={i} className="animate-scale-in flex flex-col items-center">
              <div className="h-16 w-16 mb-4 rounded-full bg-muted/80 flex items-center justify-center border border-border">
                <s.icon className={`h-8 w-8 ${s.color}`} />
              </div>
              <p className="text-5xl font-bold text-foreground font-heading">
                <AnimatedCounter target={s.val} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-lg text-muted-foreground font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Campus Health Score */}
      <section className="px-6 py-24 bg-background">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 font-heading">Live Campus Health Score</h2>
          <p className="text-muted-foreground text-lg mb-16 max-w-2xl mx-auto">Updated in real time based on complaint resolution rate.</p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-12 sm:gap-24">
            <div className="relative group">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-[60px] animate-pulse-glow" />
              <div className="relative z-10 w-64 h-64 rounded-full glass border-2 border-primary/30 flex items-center justify-center shadow-glow">
                {/* SVG Gauge Background */}
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle cx="128" cy="128" r="110" stroke="hsl(var(--muted))" strokeWidth="12" fill="none" />
                  <circle
                    cx="128" cy="128" r="110"
                    stroke="hsl(var(--primary))"
                    strokeWidth="12" fill="none"
                    strokeDasharray="690" strokeDashoffset={690 - (690 * stats.healthScore / 100)}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                    style={{ filter: "drop-shadow(0 0 8px hsl(var(--primary)))" }}
                  />
                </svg>
                <div className="flex flex-col items-center">
                  <span className="text-6xl font-extrabold text-foreground font-heading tracking-tighter">
                    {stats.loading ? '--' : <AnimatedCounter target={stats.healthScore} />}<span className="text-3xl text-muted-foreground">/100</span>
                  </span>
                  <p className={`mt-2 font-medium flex items-center gap-1 ${
                    stats.statusText === 'Improving' ? 'text-success' : 
                    stats.statusText === 'Stable' ? 'text-warning' : 'text-destructive'
                  }`}>
                    {stats.statusText === 'Improving' && <TrendingUp className="w-4 h-4" />}
                    {stats.statusText === 'Stable' && <Clock className="w-4 h-4" />}
                    {stats.statusText === 'Needs Attention' && <AlertTriangle className="w-4 h-4" />}
                    {stats.statusText}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6 text-left">
              {[
                { label: 'Fast Response', icon: Clock, color: 'text-info' },
                { label: 'Transparent System', icon: Eye, color: 'text-primary' },
                { label: 'Student Driven', icon: Users, color: 'text-success' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 glass px-6 py-4 rounded-xl border border-border shadow-sm">
                  <div className={`p-3 rounded-lg bg-muted ${item.color}`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className="text-xl font-semibold font-heading text-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Cinematic Stepper */}
      <section id="how-it-works" className="px-6 py-24 bg-background border-t border-border">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground text-center mb-20 font-heading">How It Works</h2>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-primary/10 via-primary to-primary/10" />

            {[
              { step: '01', title: 'Register', desc: 'Register with your college email to verify your student status.', icon: Lock },
              { step: '02', title: 'Report', desc: 'Submit your complaint or request with photo evidence and priority.', icon: FileText },
              { step: '03', title: 'Track', desc: 'Track resolution in real time through the visual timeline.', icon: TrendingUp },
            ].map((s, i) => (
              <div key={i} className="relative text-center animate-fade-in" style={{ animationDelay: `${i * 200}ms` }}>
                <div className="mx-auto w-24 h-24 rounded-full glass border-2 border-primary/50 shadow-glow flex items-center justify-center mb-6 relative z-10 bg-background text-primary">
                  <s.icon className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-3 font-heading">Step {s.step}: {s.title}</h3>
                <p className="text-muted-foreground text-lg leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats with animated counters */}
      <section className="border-t border-b border-border px-6 py-16 gradient-hero">
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-4 text-center">
          {[
            { icon: CheckCircle, val: stats.resolved, suffix: '', label: 'Complaints Resolved', color: 'text-success' },
            { icon: Shield, val: stats.resolutionRate, suffix: '%', label: 'Resolution Rate', color: 'text-primary' },
            { icon: Users, val: stats.students, suffix: '', label: 'Active Students', color: 'text-info' },
            { icon: Clock, val: 48, suffix: 'h', label: 'Avg Resolution Time', color: 'text-warning' },
          ].map((s, i) => (
            <div key={i} className="animate-scale-in">
              <s.icon className={`mx-auto mb-3 h-8 w-8 ${s.color}`} />
              <p className="text-4xl font-bold text-foreground">
                <AnimatedCounter target={s.val} suffix={s.suffix} />
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="px-6 py-24 bg-background border-t border-border">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground text-center mb-16 font-heading">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full space-y-4">
            <AccordionItem value="item-1" className="glass border border-border/50 rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline hover:text-primary transition-colors py-4">Who can use CampusCare?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base pb-4">
                CampusCare is exclusively built for registered students, faculty, and administrative staff. You need a valid university ID to register and access the platform.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2" className="glass border border-border/50 rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline hover:text-primary transition-colors py-4">Can I submit a complaint anonymously?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base pb-4">
                Yes, certain categories of complaints allow anonymous submission. Your identity will be hidden from the public timeline, though admins may still have access for verification purposes.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3" className="glass border border-border/50 rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline hover:text-primary transition-colors py-4">How long does it take for a complaint to be resolved?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base pb-4">
                Our average resolution time is under 24 hours. Critical and SOS alerts are prioritized instantly, while general maintenance is resolved based on the assigned severity and staff availability.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-4" className="glass border border-border/50 rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline hover:text-primary transition-colors py-4">Is the SOS feature available off-campus?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base pb-4">
                The SOS emergency alert is primarily designed for the campus geofence to instantly notify campus security. If triggered outside, it will still log your location and alert designated emergency contacts.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <footer className="border-t border-border/40 bg-card px-6 pt-20 pb-10 mt-10 text-center md:text-left text-sm text-muted-foreground relative overflow-hidden">
        {/* Glow in footer */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-primary/10 to-transparent pointer-events-none" />
        <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
          <div className="col-span-1 md:col-span-2">
            <span className="text-2xl font-bold text-foreground flex items-center justify-center md:justify-start gap-2 mb-4 font-heading">
              <img 
                src="https://res.cloudinary.com/dfmaeh4rj/image/upload/v1774198002/VIGNAN_nnlj9c.jpg"
                alt="CampusCare Logo"
                style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div className="flex items-center">
                <span>Campus</span><span style={{color: '#3b82f6'}}>Care</span>
              </div>
            </span>
            <p className="text-muted-foreground max-w-xs mx-auto md:mx-0">
              A modern platform built for students and admins to maintain campus health and transparency.
            </p>
          </div>
          <div>
            <h4 className="text-foreground font-semibold mb-6 font-heading text-lg">Quick Links</h4>
            <ul className="space-y-3">
              <li><a href="#" className="hover:text-primary transition-colors">Home</a></li>
              <li><a href="#features" className="hover:text-primary transition-colors">Features</a></li>
              <li><a href="#campus" className="hover:text-primary transition-colors">Campus Gallery</a></li>
              <li><Link to="/login" className="hover:text-primary transition-colors">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-foreground font-semibold mb-6 font-heading text-lg">Connect</h4>
            <p className="mb-4">support@campuscare.edu</p>
            <div className="flex gap-4 justify-center md:justify-start mt-4">
              <a href="#" className="w-10 h-10 rounded-full glass border-border flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm">
                <span className="sr-only">Twitter</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
              </a>
              <a href="#" className="w-10 h-10 rounded-full glass border-border flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm">
                <span className="sr-only">GitHub</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
              </a>
            </div>
          </div>
        </div>
        <div className="mt-16 pt-8 border-t border-border/20 text-center font-medium">
          <p>Made with ❤️ for students. © 2024 CampusCare.</p>
        </div>
      </footer>
    </div>
  );
}
