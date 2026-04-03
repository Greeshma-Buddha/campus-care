export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  location: string;
  status: string;
  date: string;
  student: string;
  rollNo: string;
  anonymous: boolean;
  upvote_count: number;
  remarks: string;
  assignedTo: string;
}

export interface LeaveRequest {
  id: string;
  studentName: string;
  rollNo: string;
  department: string;
  year: string;
  leaveDate: string;
  returnDate: string;
  reason: string;
  status: string;
  remark?: string;
}

export interface LostFoundItem {
  id: string;
  type: 'lost' | 'found';
  itemName: string;
  description: string;
  location: string;
  date: string;
  reportedBy: string;
  claimed: boolean;
  verified: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
}

export interface SOSAlert {
  id: string;
  studentName: string;
  rollNo: string;
  location: string;
  timestamp: string;
  status: string;
}

export interface FeedbackEntry {
  complaintId: string;
  rating: number;
  comment: string;
}

export const initialComplaints: Complaint[] = [];

export const initialLeaveRequests: LeaveRequest[] = [];

export const initialLostFound: LostFoundItem[] = [];

export const initialAnnouncements: Announcement[] = [];

export const initialSOSAlerts: SOSAlert[] = [];

export const staffMembers = [
  'Mr. Ramesh (Maintenance)',
  'Mr. Sunil (AC Maintenance)',
  'Mrs. Lakshmi (Housekeeping)',
  'Security Team',
  'Anti-Ragging Cell',
  'Canteen Committee',
  'Electrical Dept',
  'IT Support',
];

export const campusAreas = [
  { name: 'Hostel A', complaints: 8, color: 'high' },
  { name: 'Hostel B', complaints: 12, color: 'critical' },
  { name: 'Lab Block', complaints: 4, color: 'medium' },
  { name: 'Canteen', complaints: 6, color: 'high' },
  { name: 'Library', complaints: 2, color: 'low' },
  { name: 'Classroom Block A', complaints: 3, color: 'low' },
  { name: 'Classroom Block B', complaints: 7, color: 'high' },
  { name: 'Sports Complex', complaints: 1, color: 'low' },
  { name: 'Admin Block', complaints: 0, color: 'low' },
  { name: 'Parking', complaints: 2, color: 'low' },
];

// ─── Departments ───
export interface Department {
  id: string;
  name: string;
  email: string;
  head: string;
  categories: string[]; // complaint categories routed here
  totalComplaints: number;
  resolvedComplaints: number;
  avgResolutionDays: number;
  ratings: { odometer: number; count: number }; // odometer = sum of all ratings
}

export const departments: Department[] = [
  { id: 'dept-transport', name: 'Transport Department', email: 'transport@campus.com', head: 'Mr. Rajesh Gupta', categories: ['Transport'], totalComplaints: 0, resolvedComplaints: 0, avgResolutionDays: 0, ratings: { odometer: 0, count: 0 } },
  { id: 'dept-teaching', name: 'Teaching Staff', email: 'teaching@campus.com', head: 'Dr. Sunita Verma', categories: ['Teaching', 'Harassment'], totalComplaints: 0, resolvedComplaints: 0, avgResolutionDays: 0, ratings: { odometer: 0, count: 0 } },
  { id: 'dept-library', name: 'Library Department', email: 'library@campus.com', head: 'Mrs. Kavita Rao', categories: ['Library'], totalComplaints: 0, resolvedComplaints: 0, avgResolutionDays: 0, ratings: { odometer: 0, count: 0 } },
  { id: 'dept-canteen', name: 'Canteen', email: 'canteen@campus.com', head: 'Mr. Ashok Patel', categories: ['Canteen'], totalComplaints: 0, resolvedComplaints: 0, avgResolutionDays: 0, ratings: { odometer: 0, count: 0 } },
  { id: 'dept-hostel', name: 'Hostel', email: 'hostel@campus.com', head: 'Dr. Meena Iyer', categories: ['Water', 'Electricity'], totalComplaints: 0, resolvedComplaints: 0, avgResolutionDays: 0, ratings: { odometer: 0, count: 0 } },
  { id: 'dept-examcell', name: 'Exam Cell', email: 'examcell@campus.com', head: 'Prof. R.K. Sharma', categories: ['Exam'], totalComplaints: 0, resolvedComplaints: 0, avgResolutionDays: 0, ratings: { odometer: 0, count: 0 } },
  { id: 'dept-tnp', name: 'Training & Placement Cell', email: 'tnp@campus.com', head: 'Dr. Anand Mishra', categories: ['Placement'], totalComplaints: 0, resolvedComplaints: 0, avgResolutionDays: 0, ratings: { odometer: 0, count: 0 } },
  { id: 'dept-infra', name: 'Infrastructure', email: 'infra@campus.com', head: 'Mr. Suresh Nair', categories: ['Infrastructure', 'Ragging'], totalComplaints: 0, resolvedComplaints: 0, avgResolutionDays: 0, ratings: { odometer: 0, count: 0 } },
];

/** Maps a complaint category to its handling department */
export function getDepartmentForCategory(category: string): Department | undefined {
  return departments.find(d => d.categories.includes(category));
}

export interface DepartmentRating {
  id: string;
  departmentId: string;
  complaintId: string;
  studentName: string;
  rating: number;
  comment: string;
  date: string;
}

export const initialDepartmentRatings: DepartmentRating[] = [];
