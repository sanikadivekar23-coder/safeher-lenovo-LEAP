export type UserRole = 'Employee' | 'HR' | 'Counselor' | 'SuperAdmin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  department?: string;
  createdAt: string;
  updatedAt: string;
}

export type ComplaintCategory =
  | 'sexual_harassment'
  | 'verbal_harassment'
  | 'workplace_discrimination'
  | 'gender_bias'
  | 'unequal_pay'
  | 'bullying_intimidation'
  | 'stalking_unwanted_contact'
  | 'unsafe_environment'
  | 'retaliation'
  | 'other';

export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Evidence Requested'
  | 'Escalated'
  | 'Resolved'
  | 'Closed'
  | 'Reopened';

export interface StatusHistoryItem {
  id: string;
  status: ComplaintStatus;
  updatedAt: string;
  updatedBy: string; // User Name or ID
  note?: string;
}

export interface EvidenceItem {
  id: string;
  complaintId?: string; // Optional if saved in vault before filing
  ownerId: string;
  fileName: string;
  fileType: string;
  fileUrl: string; // Base64 or object-URL in dev
  uploadedAt: string;
  size: string;
}

export interface Complaint {
  id: string;
  caseId: string; // Short readable unique ID e.g. SH-1039
  submittedBy: {
    id: string;
    fullName: string;
    email: string;
    department?: string;
  } | null; // null if anonymous
  isAnonymous: boolean;
  category: ComplaintCategory;
  title: string;
  description: string;
  incidentDate: string;
  incidentTime: string;
  location: string;
  peopleInvolved: string[];
  witnesses?: string[];
  urgency: UrgencyLevel;
  status: ComplaintStatus;
  assignedTo?: {
    id: string;
    fullName: string;
    email: string;
  };
  adminNotes?: string;
  evidence: EvidenceItem[];
  statusHistory: StatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AIAnalysisResponse {
  summary: string;
  categorySuggestion: ComplaintCategory;
  evidenceChecklist: string[];
  suggestedNextActions: string[];
  urgency: UrgencyLevel;
  safetyResources: string[];
}
