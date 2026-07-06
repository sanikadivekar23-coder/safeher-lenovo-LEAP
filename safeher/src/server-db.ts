import fs from 'fs';
import path from 'path';
import { User, Complaint, EvidenceItem, UserRole } from './types.js';

// Simple lightweight password hashing for demo safety
export function simpleHash(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'sh_' + Math.abs(hash).toString(16);
}

interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  complaints: Complaint[];
  evidence: EvidenceItem[];
  resources: {
    id: string;
    title: string;
    category: string;
    content: string;
    url?: string;
  }[];
  systemConfig?: {
    maintenanceMode: boolean;
    privacyMasking: 'strict' | 'standard';
    categories: { key: string; label: string; isActive: boolean }[];
  };
}

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure data folder exists
const dbDir = path.dirname(DB_FILE);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initial seed data to make the app fully functional out-of-the-box
const INITIAL_SEED: DatabaseSchema = {
  users: [
    {
      id: 'usr-employee-1',
      fullName: 'Sarah Jenkins',
      email: 'sarah.j@example.com',
      role: 'Employee',
      department: 'Engineering',
      passwordHash: simpleHash('password123'),
      createdAt: new Date('2026-05-10T10:00:00Z').toISOString(),
      updatedAt: new Date('2026-05-10T10:00:00Z').toISOString()
    },
    {
      id: 'usr-employee-2',
      fullName: 'Emily Chen',
      email: 'emily.c@example.com',
      role: 'Employee',
      department: 'Marketing',
      passwordHash: simpleHash('password123'),
      createdAt: new Date('2026-06-01T09:30:00Z').toISOString(),
      updatedAt: new Date('2026-06-01T09:30:00Z').toISOString()
    },
    {
      id: 'usr-hr-1',
      fullName: 'Claire Sterling',
      email: 'claire.hr@safeher.org',
      role: 'HR',
      department: 'Human Resources',
      passwordHash: simpleHash('admin123'),
      createdAt: new Date('2026-01-15T08:00:00Z').toISOString(),
      updatedAt: new Date('2026-01-15T08:00:00Z').toISOString()
    },
    {
      id: 'usr-counselor-1',
      fullName: 'Dr. Marcus Vance',
      email: 'marcus.v@safeher.org',
      role: 'Counselor',
      department: 'Counseling & Wellbeing',
      passwordHash: simpleHash('support123'),
      createdAt: new Date('2026-02-10T11:00:00Z').toISOString(),
      updatedAt: new Date('2026-02-10T11:00:00Z').toISOString()
    }
  ],
  complaints: [
    {
      id: 'comp-101',
      caseId: 'SH-2904',
      submittedBy: {
        id: 'usr-employee-1',
        fullName: 'Sarah Jenkins',
        email: 'sarah.j@example.com',
        department: 'Engineering'
      },
      isAnonymous: false,
      category: 'verbal_harassment',
      title: 'Inappropriate and demeaning remarks during team standups',
      description: 'During our daily standup meetings over the last two weeks, a senior engineer has repeatedly made patronizing and gender-biased jokes about my technical input. When I attempted to redirect the discussion, he stated that women in tech "need to grow thicker skins". This was witnessed by three team members.',
      incidentDate: '2026-06-25',
      incidentTime: '10:00 AM',
      location: 'Online / Zoom Team Channel',
      peopleInvolved: ['Mark Henderson (Senior Engineer)'],
      witnesses: ['David Park', 'Alisha Miller'],
      urgency: 'medium',
      status: 'Under Review',
      assignedTo: {
        id: 'usr-hr-1',
        fullName: 'Claire Sterling',
        email: 'claire.hr@safeher.org'
      },
      evidence: [
        {
          id: 'ev-1',
          complaintId: 'comp-101',
          ownerId: 'usr-employee-1',
          fileName: 'standup_slack_chat.png',
          fileType: 'image/png',
          fileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          uploadedAt: '2026-06-26T14:22:00Z',
          size: '142 KB'
        }
      ],
      statusHistory: [
        {
          id: 'sh-1',
          status: 'Submitted',
          updatedAt: '2026-06-26T14:30:00Z',
          updatedBy: 'Sarah Jenkins',
          note: 'Complaint filed through the online SafeHer portal.'
        },
        {
          id: 'sh-2',
          status: 'Under Review',
          updatedAt: '2026-06-27T09:15:00Z',
          updatedBy: 'Claire Sterling (HR)',
          note: 'Incident report received. Initial investigation opened and scheduled zoom standup audit.'
        }
      ],
      createdAt: '2026-06-26T14:30:00Z',
      updatedAt: '2026-06-27T09:15:00Z'
    },
    {
      id: 'comp-102',
      caseId: 'SH-8841',
      submittedBy: null, // Anonymous
      isAnonymous: true,
      category: 'workplace_discrimination',
      title: 'Persistent exclusion from high-visibility accounts',
      description: 'Despite outperforming my peers in monthly sales targets, I have been systematically passed over for the new Enterprise and Tier-1 clients in the EMEA region. These high-visibility clients are exclusively assigned to male account executives with lower conversion metrics. Whenever I request feedback, I am told I need to focus on "nurturing" roles instead of aggressive sales.',
      incidentDate: '2026-06-12',
      incidentTime: '02:00 PM',
      location: '6th Floor Sales Office',
      peopleInvolved: ['Robert Cole (Sales Director)'],
      witnesses: [],
      urgency: 'high',
      status: 'Evidence Requested',
      assignedTo: {
        id: 'usr-hr-1',
        fullName: 'Claire Sterling',
        email: 'claire.hr@safeher.org'
      },
      evidence: [],
      statusHistory: [
        {
          id: 'sh-3',
          status: 'Submitted',
          updatedAt: '2026-06-15T11:00:00Z',
          updatedBy: 'Anonymous Employee',
          note: 'Anonymous report submitted.'
        },
        {
          id: 'sh-4',
          status: 'Evidence Requested',
          updatedAt: '2026-06-18T16:45:00Z',
          updatedBy: 'Claire Sterling (HR)',
          note: 'Please upload email printouts or commission sheets showing comparative account allocations if available. Rest assured that all uploads remain strictly secure.'
        }
      ],
      createdAt: '2026-06-15T11:00:00Z',
      updatedAt: '2026-06-18T16:45:00Z'
    },
    {
      id: 'comp-103',
      caseId: 'SH-1020',
      submittedBy: null, // Anonymous
      isAnonymous: true,
      category: 'sexual_harassment',
      title: 'Unwanted physical contact and comments after office hours',
      description: 'During a team dinner last month, a supervisor repeatedly sat next to me, touched my arm and shoulders inappropriately, and made suggestive comments about my outfit. I clearly moved away and expressed discomfort. Following that dinner, he has sent multiple late-night Microsoft Teams messages asking if I am home and commenting on my appearance, making me feel highly unsafe coming to the office.',
      incidentDate: '2026-07-02',
      incidentTime: '09:30 PM',
      location: 'Off-site Dinner & Teams Chat',
      peopleInvolved: ['Julian Reynolds (Marketing Lead)'],
      witnesses: [],
      urgency: 'critical',
      status: 'Submitted',
      evidence: [],
      statusHistory: [
        {
          id: 'sh-5',
          status: 'Submitted',
          updatedAt: '2026-07-04T22:10:00Z',
          updatedBy: 'Anonymous Employee',
          note: 'Anonymous complaint logged. Triggered critical response protocol due to late-night stalker-like activity.'
        }
      ],
      createdAt: '2026-07-04T22:10:00Z',
      updatedAt: '2026-07-04T22:10:00Z'
    }
  ],
  evidence: [],
  resources: [
    {
      id: 'res-1',
      title: 'Understanding Workplace Sexual Harassment Rights',
      category: 'Legal Rights',
      content: 'Under Title VII of the Civil Rights Act of 1964, sexual harassment in the workplace is illegal. This includes unwelcome sexual advances, requests for sexual favors, and other verbal or physical harassment of a sexual nature. Employers are legally obligated to investigate claims and are strictly prohibited from retaliating against employees who report harassment.'
    },
    {
      id: 'res-2',
      title: 'How to Build and Preserve an Evidence Log',
      category: 'Safety & Evidence',
      content: 'When compiling evidence, consistency and detail are crucial. Keep an active log containing: (1) Exact dates, times, and locations, (2) Detailed descriptions of exactly what was said or done, (3) Names of any witnesses present, and (4) Direct screenshots of text messages, emails, or chat logs. Ensure files are saved in secure locations such as the SafeHer Vault.'
    },
    {
      id: 'res-3',
      title: 'Dealing with Trauma: Mental Health Resources',
      category: 'Support & Care',
      content: 'Harassment and discrimination take a severe emotional toll. You are not alone. Consider reaching out to professional counselors. SafeHer recommends speaking with Dr. Marcus Vance in Employee Wellbeing or contacting the National Domestic Violence / Workplace Harassment Helpline (1-800-799-7233) for 24/7 confidential counseling.'
    }
  ]
};

export class Db {
  static read(): DatabaseSchema {
    try {
      if (!fs.existsSync(DB_FILE)) {
        this.write(INITIAL_SEED);
        return INITIAL_SEED;
      }
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      
      let modified = false;
      
      // Auto-add SuperAdmin if not exists
      if (!parsed.users || !parsed.users.some(u => u.role === 'SuperAdmin' || u.email === 'admin@safeher.org')) {
        parsed.users = parsed.users || [];
        parsed.users.push({
          id: 'usr-admin-master',
          fullName: 'System Administrator',
          email: 'admin@safeher.org',
          role: 'SuperAdmin',
          department: 'Global Operations & Compliance',
          passwordHash: simpleHash('admin123'),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        modified = true;
      }

      // Auto-add systemConfig if not exists
      if (!parsed.systemConfig) {
        parsed.systemConfig = {
          maintenanceMode: false,
          privacyMasking: 'standard',
          categories: [
            { key: 'sexual_harassment', label: 'Sexual Harassment', isActive: true },
            { key: 'verbal_harassment', label: 'Verbal Harassment', isActive: true },
            { key: 'workplace_discrimination', label: 'Workplace Discrimination', isActive: true },
            { key: 'gender_bias', label: 'Gender Bias', isActive: true },
            { key: 'unequal_pay', label: 'Unequal Pay Concerns', isActive: true },
            { key: 'bullying_intimidation', label: 'Bullying & Intimidation', isActive: true },
            { key: 'stalking_unwanted_contact', label: 'Stalking & Unwanted Contact', isActive: true },
            { key: 'unsafe_environment', label: 'Unsafe Environment', isActive: true },
            { key: 'retaliation', label: 'Retaliation', isActive: true },
            { key: 'other', label: 'Other Equality Concerns', isActive: true }
          ]
        };
        modified = true;
      }

      if (modified) {
        this.write(parsed);
      }
      return parsed;
    } catch (e) {
      console.error('Error reading DB, resetting to seed:', e);
      this.write(INITIAL_SEED);
      return INITIAL_SEED;
    }
  }

  static write(data: DatabaseSchema): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to write database file:', e);
    }
  }

  static getUsers() {
    return this.read().users;
  }

  static findUserByEmail(email: string) {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  }

  static findUserById(id: string) {
    return this.getUsers().find(u => u.id === id);
  }

  static createUser(user: User & { passwordHash: string }) {
    const db = this.read();
    db.users.push(user);
    this.write(db);
    return user;
  }

  static getComplaints() {
    return this.read().complaints;
  }

  static findComplaintById(id: string) {
    return this.getComplaints().find(c => c.id === id || c.caseId === id);
  }

  static createComplaint(complaint: Complaint) {
    const db = this.read();
    db.complaints.unshift(complaint); // Put new complaints at the top
    this.write(db);
    return complaint;
  }

  static updateComplaint(id: string, updates: Partial<Complaint>) {
    const db = this.read();
    const idx = db.complaints.findIndex(c => c.id === id);
    if (idx !== -1) {
      db.complaints[idx] = {
        ...db.complaints[idx],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.write(db);
      return db.complaints[idx];
    }
    return null;
  }

  static getEvidenceVault(userId: string) {
    const db = this.read();
    // Return evidence uploaded to vault directly or attached to their own non-anonymous complaints
    return db.evidence.filter(e => e.ownerId === userId);
  }

  static addEvidence(item: EvidenceItem) {
    const db = this.read();
    db.evidence.push(item);
    
    // Also attach to corresponding complaint if target ID provided
    if (item.complaintId) {
      const compIdx = db.complaints.findIndex(c => c.id === item.complaintId);
      if (compIdx !== -1) {
        db.complaints[compIdx].evidence.push(item);
        db.complaints[compIdx].updatedAt = new Date().toISOString();
      }
    }
    
    this.write(db);
    return item;
  }

  static removeEvidence(id: string, userId: string) {
    const db = this.read();
    const item = db.evidence.find(e => e.id === id && e.ownerId === userId);
    if (!item) return false;

    // Delete from global list
    db.evidence = db.evidence.filter(e => e.id !== id);

    // Also remove from complaint if attached
    if (item.complaintId) {
      const compIdx = db.complaints.findIndex(c => c.id === item.complaintId);
      if (compIdx !== -1) {
        db.complaints[compIdx].evidence = db.complaints[compIdx].evidence.filter(e => e.id !== id);
      }
    }

    this.write(db);
    return true;
  }

  static getResources() {
    return this.read().resources;
  }

  static getSystemConfig() {
    const db = this.read();
    if (!db.systemConfig) {
      db.systemConfig = {
        maintenanceMode: false,
        privacyMasking: 'standard',
        categories: [
          { key: 'sexual_harassment', label: 'Sexual Harassment', isActive: true },
          { key: 'verbal_harassment', label: 'Verbal Harassment', isActive: true },
          { key: 'workplace_discrimination', label: 'Workplace Discrimination', isActive: true },
          { key: 'gender_bias', label: 'Gender Bias', isActive: true },
          { key: 'unequal_pay', label: 'Unequal Pay Concerns', isActive: true },
          { key: 'bullying_intimidation', label: 'Bullying & Intimidation', isActive: true },
          { key: 'stalking_unwanted_contact', label: 'Stalking & Unwanted Contact', isActive: true },
          { key: 'unsafe_environment', label: 'Unsafe Environment', isActive: true },
          { key: 'retaliation', label: 'Retaliation', isActive: true },
          { key: 'other', label: 'Other Equality Concerns', isActive: true }
        ]
      };
      this.write(db);
    }
    return db.systemConfig;
  }

  static updateSystemConfig(config: Partial<{ maintenanceMode: boolean; privacyMasking: 'strict' | 'standard'; categories: { key: string; label: string; isActive: boolean }[] }>) {
    const db = this.read();
    db.systemConfig = {
      ...this.getSystemConfig(),
      ...config
    } as any;
    this.write(db);
    return db.systemConfig;
  }

  static deleteUser(id: string) {
    const db = this.read();
    db.users = db.users.filter(u => u.id !== id);
    this.write(db);
    return true;
  }

  static updateUserRole(id: string, role: UserRole) {
    const db = this.read();
    const idx = db.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      db.users[idx].role = role;
      db.users[idx].updatedAt = new Date().toISOString();
      this.write(db);
      return db.users[idx];
    }
    return null;
  }

  static deleteComplaint(id: string) {
    const db = this.read();
    db.complaints = db.complaints.filter(c => c.id !== id && c.caseId !== id);
    this.write(db);
    return true;
  }

  static resetDb() {
    this.write(INITIAL_SEED);
    return true;
  }
}
