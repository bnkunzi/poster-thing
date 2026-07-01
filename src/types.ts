export type ComplaintCategory =
  | 'academic'
  | 'ict'
  | 'environmental'
  | 'financial'
  | 'safety'
  | 'suggestions';

export type ComplaintStatus = 'Pending' | 'Under Investigation' | 'Resolved';

export interface TimelineUpdate {
  id: string;
  date: string;
  message: string;
  status: ComplaintStatus;
}

export interface Complaint {
  id: string;
  category: ComplaintCategory;
  title: string;
  description: string;
  isAnonymous: boolean;
  receiveFeedback?: boolean;
  portalRole?: 'student' | 'staff';
  studentName?: string;
  studentId?: string;
  email?: string;
  phoneNumber?: string;
  createdAt: string;
  referenceNumber: string;
  status: ComplaintStatus;
  urgency: 'low' | 'medium' | 'high';
  updates: TimelineUpdate[];
}

export interface CmsPost {
  id: string;
  title: string;
  body: string;
  published: boolean;
  createdAt: string;
}

export interface CategoryDetails {
  id: ComplaintCategory;
  title: string;
  description: string;
  iconName: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}
