import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { User, Briefcase, Mail, Hash, Building2 } from 'lucide-react';
import { ErrorBoundary } from '@/App';

export default function StaffProfile() {
  return (
    <ErrorBoundary>
      <StaffProfileContent />
    </ErrorBoundary>
  );
}

function StaffProfileContent() {
  const { user } = useAuth();

  // Based on Step 9 of prompt: Show HOD profile details exactly as defined if user is HOD.
  // We can inject static fallbacks seamlessly.
  const isHOD = user?.email === 'dr.rohithkumar@vignaniit.edu.in' || user?.role === 'hod';
  const isLibraryHead = user?.email === 'varresrinivas31@gmail.com' || user?.role === 'library_head';
  
  const profileData = isHOD ? {
    name: 'Dr. K. Rohit Kumar',
    employeeId: '12193',
    department: 'CSE-CS',
    roleLabel: 'Head of Department',
    email: 'dr.rohithkumar@vignaniit.edu.in',
    avatarLetter: 'R'
  } : isLibraryHead ? {
    name: 'V. Srinivas Rao',
    employeeId: '11033',
    department: 'Library',
    roleLabel: 'Library Head',
    email: 'varresrinivas31@gmail.com',
    avatarLetter: 'V'
  } : {
    name: user?.name || 'Staff Member',
    employeeId: user?.employeeId || 'N/A',
    department: user?.department || 'N/A',
    roleLabel: user?.role === 'coordinator' ? 'Coordinator' :
               user?.role === 'transport_head' ? 'Transport Head' :
               user?.role === 'library_head' ? 'Library Head' :
               user?.role === 'discipline' ? 'Discipline Committee' : 'Staff',
    email: user?.email || 'N/A',
    avatarLetter: user?.name ? user.name.charAt(0).toUpperCase() : 'S'
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in p-4">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your professional information</p>
      </div>

      <Card className="border-border shadow-sm overflow-hidden">
        {/* Cover Graphic / Header Background */}
        <div className="h-32 bg-gradient-to-r from-primary/30 via-primary/10 to-transparent flex items-end px-8 pb-4">
           {/* Can place something here optionally */}
        </div>
        
        <CardContent className="px-8 pb-8 relative">
          <div className="absolute -top-12 left-8">
            <div className="h-24 w-24 rounded-full border-4 border-card bg-primary flex items-center justify-center text-4xl font-bold text-primary-foreground shadow-md">
              {profileData.avatarLetter}
            </div>
          </div>
          
          <div className="pt-16 pb-6 border-b border-border mb-6">
            <h2 className="text-2xl font-bold text-foreground">{profileData.name}</h2>
            <p className="text-primary font-medium mt-1">{profileData.roleLabel}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div className="space-y-6">
              <div className="flex items-center gap-4 group">
                <div className="bg-muted/50 p-3 rounded-lg group-hover:bg-primary/10 transition-colors">
                  <User className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <p className="text-muted-foreground font-medium mb-0.5">Full Name</p>
                  <p className="font-semibold text-foreground text-base">{profileData.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="bg-muted/50 p-3 rounded-lg group-hover:bg-primary/10 transition-colors">
                  <Mail className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <p className="text-muted-foreground font-medium mb-0.5">Email Address</p>
                  <p className="font-semibold text-foreground text-base">{profileData.email}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4 group">
                <div className="bg-muted/50 p-3 rounded-lg group-hover:bg-primary/10 transition-colors">
                  <Hash className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <p className="text-muted-foreground font-medium mb-0.5">Employee ID</p>
                  <p className="font-semibold text-foreground text-base">{profileData.employeeId}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="bg-muted/50 p-3 rounded-lg group-hover:bg-primary/10 transition-colors">
                  <Building2 className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <p className="text-muted-foreground font-medium mb-0.5">Department</p>
                  <p className="font-semibold text-foreground text-base">{profileData.department}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
