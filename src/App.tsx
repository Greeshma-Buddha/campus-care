import React, { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";

import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import StudentDashboard from "@/pages/student/Dashboard";
import SubmitComplaint from "@/pages/student/SubmitComplaint";
import MyComplaints from "@/pages/student/MyComplaints";
import ComplaintDetails from "@/pages/student/ComplaintDetails";
import LeavePermission from "@/pages/student/LeavePermission";
import LostFound from "@/pages/student/LostFound";
import Announcements from "@/pages/student/Announcements";
import Profile from "@/pages/student/Profile";
import Feedback from "@/pages/student/Feedback";
import AdminDashboard from "@/pages/admin/Dashboard";
import ManageComplaints from "@/pages/admin/ManageComplaints";
import AdminComplaintDetail from "@/pages/admin/ComplaintDetail";
import LeaveRequests from "@/pages/admin/LeaveRequests";
import LostFoundManagement from "@/pages/admin/LostFoundManagement";
import AnnouncementsManagement from "@/pages/admin/AnnouncementsManagement";
import Reports from "@/pages/admin/Reports";
import EscalatedComplaints from "@/pages/admin/EscalatedComplaints";
import SOSAlerts from "@/pages/admin/SOSAlerts";
import DepartmentDashboard from "@/pages/department/Dashboard";
import DepartmentRatings from "@/pages/DepartmentRatings";
import NotFound from "@/pages/NotFound";
import StaffDashboard from "@/pages/staff/Dashboard";
import StaffComplaints from "@/pages/staff/Complaints";
import StaffLeaveRequests from "@/pages/staff/LeaveRequests";
import StaffAnnouncements from "@/pages/staff/Announcements";
import StaffPublicIssues from "@/pages/staff/PublicIssues";
import StaffLostFound from "@/pages/staff/LostFound";
import StaffProfile from "@/pages/staff/Profile";
import PublicIssues from "@/pages/PublicIssues";
import ViewComplaints from "@/pages/student/ViewComplaints";
import StaffFeedback from "@/pages/staff/Feedback";
import MostUpvoted from "@/pages/MostUpvoted";
import ManageCases from "@/pages/student/ManageCases";

export class ErrorBoundary extends React.Component<any, any> {
  state = { hasError: false, error: null as any }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{padding: 40, color: 'red'}}>
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.href = '/staff/dashboard'}>
            Go to Dashboard
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

const queryClient = new QueryClient();

const StudentRoute = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute allowedRoles={['student', 'discipline']}><AppLayout>{children}</AppLayout></ProtectedRoute>
);
const AdminRoute = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute allowedRoles={['admin', 'coordinator']}><AppLayout>{children}</AppLayout></ProtectedRoute>
);
const DeptRoute = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute allowedRoles={['department']}><AppLayout>{children}</AppLayout></ProtectedRoute>
);
const StaffRoute = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute allowedRoles={['coordinator', 'transport_head', 'library_head', 'discipline', 'hod', 'staff', 'department']}><AppLayout>{children}</AppLayout></ProtectedRoute>
);
const AnyAuthRoute = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute><AppLayout>{children}</AppLayout></ProtectedRoute>
);

const AppContent = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        supabase.auth.getSession().then(({ data: { session } }) => {
          if (!session && !['/login', '/register', '/'].includes(location.pathname)) {
            navigate('/login');
          }
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [navigate, location.pathname]);

  return (
    <Routes key={location.pathname}>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Student */}
            <Route path="/dashboard" element={<StudentRoute><StudentDashboard /></StudentRoute>} />
            <Route path="/submit-complaint" element={<StudentRoute><SubmitComplaint /></StudentRoute>} />
            <Route path="/my-complaints" element={<StudentRoute><MyComplaints /></StudentRoute>} />
            <Route path="/view-complaints" element={<StudentRoute><ViewComplaints /></StudentRoute>} />
            <Route path="/complaint/:id" element={<StudentRoute><ComplaintDetails /></StudentRoute>} />
            <Route path="/leave-permission" element={<StudentRoute><LeavePermission /></StudentRoute>} />
            <Route path="/lost-found" element={<StudentRoute><LostFound /></StudentRoute>} />
            <Route path="/announcements" element={<StudentRoute><Announcements /></StudentRoute>} />
            <Route path="/profile" element={<StudentRoute><Profile /></StudentRoute>} />
            <Route path="/feedback" element={<StudentRoute><Feedback /></StudentRoute>} />
            <Route path="/manage-cases" element={<StudentRoute><ManageCases /></StudentRoute>} />

            {/* Admin / Coordinator */}
            <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/manage-complaints" element={<AdminRoute><ManageComplaints /></AdminRoute>} />
            <Route path="/admin/complaint/:id" element={<AdminRoute><AdminComplaintDetail /></AdminRoute>} />
            <Route path="/admin/leave-requests" element={<AdminRoute><LeaveRequests /></AdminRoute>} />
            <Route path="/admin/lost-found" element={<AdminRoute><LostFoundManagement /></AdminRoute>} />
            <Route path="/admin/announcements" element={<AdminRoute><AnnouncementsManagement /></AdminRoute>} />
            <Route path="/admin/reports" element={<AdminRoute><Reports /></AdminRoute>} />
            <Route path="/admin/escalated" element={<AdminRoute><EscalatedComplaints /></AdminRoute>} />
            <Route path="/admin/sos-alerts" element={<AdminRoute><SOSAlerts /></AdminRoute>} />

            {/* Department */}
            <Route path="/department/dashboard" element={<DeptRoute><DepartmentDashboard /></DeptRoute>} />

            {/* Staff / HOD */}
            <Route path="/staff/dashboard" element={<StaffRoute><StaffDashboard /></StaffRoute>} />
            <Route path="/staff/complaints" element={<StaffRoute><StaffComplaints /></StaffRoute>} />
            <Route path="/staff/leave-requests" element={<StaffRoute><StaffLeaveRequests /></StaffRoute>} />
            <Route path="/staff/announcements" element={<StaffRoute><StaffAnnouncements /></StaffRoute>} />
            <Route path="/staff/public-issues" element={<StaffRoute><StaffPublicIssues /></StaffRoute>} />
            <Route path="/staff/lost-found" element={<StaffRoute><StaffLostFound /></StaffRoute>} />
            <Route path="/staff/ratings" element={<StaffRoute><DepartmentRatings /></StaffRoute>} />
            <Route path="/staff/profile" element={<StaffRoute><StaffProfile /></StaffRoute>} />
            <Route path="/staff/feedback" element={<StaffRoute><StaffFeedback /></StaffRoute>} />

            {/* Shared — visible to all authenticated users */}
            <Route path="/department/ratings" element={<AnyAuthRoute><DepartmentRatings /></AnyAuthRoute>} />
            <Route path="/public-issues" element={<AnyAuthRoute><PublicIssues /></AnyAuthRoute>} />
            
            <Route path="/most-upvoted" element={<StudentRoute><MostUpvoted /></StudentRoute>} />
            <Route path="/staff/most-upvoted" element={<StaffRoute><MostUpvoted /></StaffRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
  );
};

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <AppContent />
          </TooltipProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
