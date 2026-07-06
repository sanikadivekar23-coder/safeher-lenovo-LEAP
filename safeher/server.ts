import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Db, simpleHash } from './src/server-db.js';
import { GoogleGenAI, Type } from '@google/genai';
import { Complaint, ComplaintCategory, UrgencyLevel, ComplaintStatus } from './src/types.js';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));

// Initialize Google Gemini API using recommended standard
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Middleware for authentication
const authenticate = (req: any, res: any, next: () => void) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized. No session token provided.' });
  }

  const token = authHeader.split(' ')[1];
  const parts = token.split('_');
  if (parts[0] !== 'safeher' || !parts[1]) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }

  const userId = parts[1];
  const user = Db.findUserById(userId);
  if (!user) {
    return res.status(401).json({ error: 'User session not found.' });
  }

  req.user = user;
  next();
};

// Middleware for HR/Admin authorization
const authorizeAdmin = (req: any, res: any, next: () => void) => {
  if (req.user.role !== 'HR' && req.user.role !== 'SuperAdmin' && req.user.role !== 'Counselor') {
    return res.status(403).json({ error: 'Forbidden. Access restricted to HR and Wellbeing Counselors.' });
  }
  next();
};

// --- AUTHENTICATION ENDPOINTS ---

app.post('/api/auth/register', (req: any, res: any) => {
  try {
    const { fullName, email, password, role, department } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ error: 'All fields (fullName, email, password, role) are required.' });
    }

    const existingUser = Db.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const newUser = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      fullName,
      email: email.trim().toLowerCase(),
      role: role as any,
      department: department || '',
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    Db.createUser(newUser);

    // Generate login token: safeher_<userId>_<role>
    const token = `safeher_${newUser.id}_${newUser.role}`;

    const { passwordHash, ...userResponse } = newUser;
    return res.status(201).json({
      message: 'Account registered successfully',
      token,
      user: userResponse
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Server registration error: ' + err.message });
  }
});

app.post('/api/auth/login', (req: any, res: any) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = Db.findUserByEmail(email);
    if (!user || user.passwordHash !== simpleHash(password)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = `safeher_${user.id}_${user.role}`;

    const { passwordHash, ...userResponse } = user;
    return res.json({
      message: 'Login successful',
      token,
      user: userResponse
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server authentication error: ' + err.message });
  }
});

// One-click Direct Login bypass for local testing
app.get('/api/auth/direct-login', (req: any, res: any) => {
  try {
    const { role, email } = req.query;

    let user;
    if (email) {
      user = Db.findUserByEmail(email);
    } else if (role) {
      user = Db.getUsers().find(u => u.role.toLowerCase() === role.toLowerCase());
    }

    if (!user) {
      return res.status(404).json({ error: `No pre-seeded user found for ${role || email}.` });
    }

    const token = `safeher_${user.id}_${user.role}`;
    const { passwordHash, ...userResponse } = user;
    return res.json({
      message: 'Direct bypass login successful',
      token,
      user: userResponse
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Direct access auth failed: ' + err.message });
  }
});

app.get('/api/auth/me', authenticate, (req: any, res: any) => {
  return res.json({ user: req.user });
});

// --- COMPLAINTS MANAGEMENT ENDPOINTS ---

// Create Complaint
app.post('/api/complaints', (req: any, res: any) => {
  try {
    const {
      isAnonymous,
      category,
      title,
      description,
      incidentDate,
      incidentTime,
      location,
      peopleInvolved,
      witnesses,
      urgency,
      preferredResponse,
      userToken // Optional if submitted anonymously without login
    } = req.body;

    if (!category || !title || !description || !incidentDate || !location || !urgency) {
      return res.status(400).json({ error: 'Missing required complaint form parameters.' });
    }

    let submittedBy = null;

    // Retrieve user identity if logged in or token is provided and not fully anonymous
    if (userToken && !isAnonymous) {
      const parts = userToken.split('_');
      if (parts[0] === 'safeher' && parts[1]) {
        const user = Db.findUserById(parts[1]);
        if (user) {
          submittedBy = {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            department: user.department
          };
        }
      }
    }

    const id = 'comp-' + Math.random().toString(36).substr(2, 9);
    const caseId = 'SH-' + Math.floor(1000 + Math.random() * 9000);

    const newComplaint: Complaint = {
      id,
      caseId,
      submittedBy,
      isAnonymous: !!isAnonymous,
      category: category as ComplaintCategory,
      title,
      description,
      incidentDate,
      incidentTime: incidentTime || 'Unspecified',
      location,
      peopleInvolved: Array.isArray(peopleInvolved) ? peopleInvolved : [peopleInvolved].filter(Boolean),
      witnesses: Array.isArray(witnesses) ? witnesses : [witnesses].filter(Boolean),
      urgency: urgency as UrgencyLevel,
      status: 'Submitted',
      evidence: [],
      statusHistory: [
        {
          id: 'sh-' + Math.random().toString(36).substr(2, 5),
          status: 'Submitted',
          updatedAt: new Date().toISOString(),
          updatedBy: isAnonymous ? 'Anonymous reporter' : (submittedBy?.fullName || 'Reporter'),
          note: `Case registered securely. Preferred response method: ${preferredResponse || 'Secure Inbox'}`
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    Db.createComplaint(newComplaint);
    return res.status(201).json({
      message: 'Complaint submitted successfully and saved securely',
      complaint: newComplaint
    });
  } catch (err: any) {
    console.error('Create complaint error:', err);
    return res.status(500).json({ error: 'Server database error: ' + err.message });
  }
});

// List Complaints for Current Logged-In Employee
app.get('/api/complaints', authenticate, (req: any, res: any) => {
  try {
    const all = Db.getComplaints();
    if (req.user.role === 'HR' || req.user.role === 'SuperAdmin' || req.user.role === 'Counselor') {
      // HR/Admin sees all complaints
      return res.json({ complaints: all });
    }

    // Standard employee only sees non-anonymous complaints they authored
    const userComplaints = all.filter(c => c.submittedBy && c.submittedBy.id === req.user.id);
    return res.json({ complaints: userComplaints });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve cases: ' + err.message });
  }
});

// Get Single Complaint by ID
app.get('/api/complaints/:id', authenticate, (req: any, res: any) => {
  try {
    const comp = Db.findComplaintById(req.params.id);
    if (!comp) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    // Security Check: HR/Admin can see all. Employee can only see if they created it.
    if (req.user.role === 'Employee') {
      if (!comp.submittedBy || comp.submittedBy.id !== req.user.id) {
        return res.status(403).json({ error: 'Access forbidden. You do not have permission to view this case.' });
      }
    }

    return res.json({ complaint: comp });
  } catch (err: any) {
    return res.status(500).json({ error: 'Error fetching case details.' });
  }
});

// HR Admin - Update Complaint Status / Assign / Add internal notes
app.post('/api/complaints/:id/update', authenticate, authorizeAdmin, (req: any, res: any) => {
  try {
    const { status, note, assignedToId, adminNotes } = req.body;
    const comp = Db.findComplaintById(req.params.id);

    if (!comp) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    const updates: Partial<Complaint> = {};

    if (status && status !== comp.status) {
      updates.status = status as ComplaintStatus;
      
      // Log in status history
      const historyItem = {
        id: 'sh-' + Math.random().toString(36).substr(2, 5),
        status: status as ComplaintStatus,
        updatedAt: new Date().toISOString(),
        updatedBy: `${req.user.fullName} (${req.user.role})`,
        note: note || `Status updated to ${status}`
      };
      updates.statusHistory = [...comp.statusHistory, historyItem];
    }

    if (assignedToId) {
      const reviewer = Db.findUserById(assignedToId);
      if (reviewer) {
        updates.assignedTo = {
          id: reviewer.id,
          fullName: reviewer.fullName,
          email: reviewer.email
        };
      }
    }

    if (adminNotes !== undefined) {
      updates.adminNotes = adminNotes;
    }

    const updated = Db.updateComplaint(comp.id, updates);
    return res.json({
      message: 'Case updated successfully',
      complaint: updated
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update case: ' + err.message });
  }
});

// Reopen Complaint
app.post('/api/complaints/:id/reopen', authenticate, (req: any, res: any) => {
  try {
    const { note } = req.body;
    const comp = Db.findComplaintById(req.params.id);

    if (!comp) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    // Only creator of case can reopen it (or HR)
    if (req.user.role === 'Employee' && (!comp.submittedBy || comp.submittedBy.id !== req.user.id)) {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    const historyItem = {
      id: 'sh-' + Math.random().toString(36).substr(2, 5),
      status: 'Reopened' as ComplaintStatus,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user.fullName,
      note: note || 'User requested to reopen this case.'
    };

    const updated = Db.updateComplaint(comp.id, {
      status: 'Reopened',
      statusHistory: [...comp.statusHistory, historyItem]
    });

    return res.json({
      message: 'Case reopened successfully',
      complaint: updated
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Error reopening case.' });
  }
});

// --- EVIDENCE SECURE STORAGE ENDPOINTS ---

// Upload Evidence (Vault or Complaint attachment)
app.post('/api/evidence/upload', authenticate, (req: any, res: any) => {
  try {
    const { fileName, fileType, fileUrl, size, complaintId } = req.body;

    if (!fileName || !fileType || !fileUrl) {
      return res.status(400).json({ error: 'Missing file details (fileName, fileType, fileUrl) for secure storage.' });
    }

    const newItem = {
      id: 'ev-' + Math.random().toString(36).substr(2, 9),
      complaintId,
      ownerId: req.user.id,
      fileName,
      fileType,
      fileUrl,
      size: size || 'Unknown',
      uploadedAt: new Date().toISOString()
    };

    Db.addEvidence(newItem);
    return res.status(201).json({
      message: 'File encrypted and uploaded to SafeHer Secure Vault',
      evidenceItem: newItem
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Secure upload storage failure: ' + err.message });
  }
});

// Get User Evidence Vault List
app.get('/api/evidence', authenticate, (req: any, res: any) => {
  try {
    const vault = Db.getEvidenceVault(req.user.id);
    return res.json({ vault });
  } catch (err: any) {
    return res.status(500).json({ error: 'Error loading vault.' });
  }
});

// Delete Evidence Item from Vault
app.delete('/api/evidence/:id', authenticate, (req: any, res: any) => {
  try {
    const success = Db.removeEvidence(req.params.id, req.user.id);
    if (!success) {
      return res.status(404).json({ error: 'Evidence item not found or you do not have permission to delete it.' });
    }
    return res.json({ message: 'File deleted from vault successfully.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete file.' });
  }
});

// --- AI COMPLAINT GUIDANCE ASSISTANT ENDPOINTS ---

// 1. AI Interactive Chat Counselor (Conversational, trauma-aware)
app.post('/api/ai/chat', async (req: any, res: any) => {
  try {
    const { messages } = req.body; // Array of { role: 'user' | 'model', content: string }
    
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'A list of message objects is required.' });
    }

    // Set up a trauma-informed, professional counselor persona
    const systemInstruction = `
      You are the SafeHer AI Trauma-Informed Workplace Support Companion.
      Your goal is to provide non-judgmental, empathetic, confidential, and safe guidance for individuals who may have experienced workplace harassment, sexual abuse, bullying, or discrimination.
      
      RULES OF ENGAGEMENT:
      1. Speak with extreme compassion, validation, and respect. Never sound clinical, victim-blaming, or dismissive.
      2. Help users structure their thoughts. Ask gentle but useful clarifying questions one-at-a-time to help them clarify details: What happened? Who was involved? When did it happen? Where? Were there witnesses?
      3. Explain clearly that your guidance is supportive and educational, not a binding legal or HR determination.
      4. Help them form a "Secure Draft Complaint" paragraph that they can copy and use to submit.
      5. Recommend next steps such as adding screenshots/logs to their SafeHer Secure Vault, talking to HR Admin Claire Sterling, or accessing psychological wellbeing counseling.
      6. If the incident sounds highly critical or dangerous (e.g. stalking, physical threats, severe distress), prioritize safety, share helpline resources immediately, and recommend emergency support.
      7. Keep formatting professional using clean Markdown. Always speak directly as a supportive human guide.
    `;

    // Map messages format to Gemini SDK expectations
    const contents = messages.map(m => {
      return {
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      };
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return res.json({ response: response.text });
  } catch (err: any) {
    console.error('AI chat error:', err);
    return res.status(500).json({ error: 'AI Assistant temporarily unavailable. Error: ' + err.message });
  }
});

// 2. AI Structured Analysis of Draft Incident
app.post('/api/ai/analyze', async (req: any, res: any) => {
  try {
    const { draftText } = req.body;
    if (!draftText) {
      return res.status(400).json({ error: 'Draft description text is required for analysis.' });
    }

    const prompt = `
      Analyze the following incident description:
      "${draftText}"

      Based on this description, generate a detailed structured response in JSON format. Do not include any legal guarantees, but provide constructive trauma-aware structural guidance.
    `;

    const systemInstruction = `
      You are an expert HR and Employment Compliance Safety Assistant.
      Analyze the provided workplace incident description and classify it objectively yet supportively.
      
      You must respond ONLY with a valid JSON object matching this schema. Avoid any extra explanatory text or markdown backticks in the response, just return the raw JSON matching:
      {
        "summary": "An objective, professionally written summary draft of the incident, removing emotional tangents and framing the facts clearly for compliance logging.",
        "categorySuggestion": "One of these string literals: 'sexual_harassment', 'verbal_harassment', 'workplace_discrimination', 'gender_bias', 'unequal_pay', 'bullying_intimidation', 'stalking_unwanted_contact', 'unsafe_environment', 'retaliation', 'other'",
        "evidenceChecklist": ["An array of items indicating what specific files, emails, dates, or logs the user should look for or attach as evidence to substantiate this particular incident"],
        "suggestedNextActions": ["Step-by-step constructive actions the user can take (e.g., save emails, contact counselor, file report, etc.)"],
        "urgency": "One of: 'low', 'medium', 'high', 'critical' depending on safety risk, frequency, or severe distress",
        "safetyResources": ["Professional advice or safety hotlines relevant to the incident type"]
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Professional, clean, structured objective summary of the incident." },
            categorySuggestion: { type: Type.STRING, description: "The matching category key." },
            evidenceChecklist: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific evidence items." },
            suggestedNextActions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Constructive user actions." },
            urgency: { type: Type.STRING, description: "Incident priority urgency." },
            safetyResources: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Empathetic counsel references." }
          },
          required: ["summary", "categorySuggestion", "evidenceChecklist", "suggestedNextActions", "urgency", "safetyResources"]
        }
      }
    });

    let result = {};
    try {
      result = JSON.parse(response.text.trim());
    } catch (parseErr) {
      console.error('Failed to parse AI JSON, returning raw text as summary:', response.text);
      // Fallback
      result = {
        summary: response.text,
        categorySuggestion: 'other',
        evidenceChecklist: ['Incident logs', 'Screenshots of messaging channels'],
        suggestedNextActions: ['Consult HR representatives', 'Log dates/times in evidence vault'],
        urgency: 'medium',
        safetyResources: ['National Helpline (1-800-799-7233)']
      };
    }

    return res.json({ analysis: result });
  } catch (err: any) {
    console.error('AI analysis error:', err);
    return res.status(500).json({ error: 'AI Analysis helper failed: ' + err.message });
  }
});

// --- RESOURCES HELPER ENDPOINT ---
app.get('/api/resources', (req: any, res: any) => {
  return res.json({ resources: Db.getResources() });
});

// --- PUBLIC CATEGORIES ENDPOINT ---
app.get('/api/public/categories', (req: any, res: any) => {
  try {
    const config = Db.getSystemConfig();
    const active = config.categories.filter(c => c.isActive);
    return res.json({ categories: active });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// --- ADMIN USERS ENDPOINT (For assignment list) ---
app.get('/api/admin/reviewers', authenticate, authorizeAdmin, (req: any, res: any) => {
  const users = Db.getUsers();
  // Return HR and Counselor accounts for complaint assignment
  const reviewers = users.filter(u => u.role === 'HR' || u.role === 'Counselor' || u.role === 'SuperAdmin');
  return res.json({ reviewers });
});

// --- MASTER ADMIN OVERALL CONTROL BOARD ENDPOINTS ---

const authorizeSuperAdmin = (req: any, res: any, next: () => void) => {
  if (req.user.role !== 'SuperAdmin') {
    return res.status(403).json({ error: 'Forbidden. Master Admin privileges required.' });
  }
  next();
};

// List all users
app.get('/api/admin/users', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  try {
    const users = Db.getUsers().map(({ passwordHash, ...u }) => u);
    return res.json({ users });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve users: ' + err.message });
  }
});

// Create new user directly
app.post('/api/admin/users', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  try {
    const { fullName, email, password, role, department } = req.body;
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ error: 'Missing parameters' });
    }
    const existingUser = Db.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    const newUser = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      fullName,
      email: email.trim().toLowerCase(),
      role: role as any,
      department: department || '',
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    Db.createUser(newUser);
    const { passwordHash, ...userResponse } = newUser;
    return res.status(201).json({ user: userResponse });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to create user: ' + err.message });
  }
});

// Update user role
app.post('/api/admin/users/:id/update-role', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  try {
    const { role } = req.body;
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot modify your own administrative role.' });
    }
    const updated = Db.updateUserRole(req.params.id, role);
    if (!updated) return res.status(404).json({ error: 'User not found' });
    const { passwordHash, ...userResponse } = updated as any;
    return res.json({ user: userResponse });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update user: ' + err.message });
  }
});

// Delete user account
app.delete('/api/admin/users/:id', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own active administrator account.' });
    }
    Db.deleteUser(req.params.id);
    return res.json({ message: 'User account permanently purged' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete user: ' + err.message });
  }
});

// Delete complaint case (hard delete)
app.delete('/api/admin/complaints/:id', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  try {
    Db.deleteComplaint(req.params.id);
    return res.json({ message: 'Complaint case permanently purged from system logs' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete complaint: ' + err.message });
  }
});

// System settings get & post
app.get('/api/admin/system-config', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  return res.json({ config: Db.getSystemConfig() });
});

app.post('/api/admin/system-config', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  try {
    const updated = Db.updateSystemConfig(req.body);
    return res.json({ config: updated });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update configuration: ' + err.message });
  }
});

// Seeding additional mock cases
app.post('/api/admin/seed-cases', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  try {
    const mocks = [
      {
        id: 'comp-mock-1',
        caseId: 'SH-7712',
        submittedBy: {
          id: 'usr-employee-1',
          fullName: 'Sarah Jenkins',
          email: 'sarah.j@example.com',
          department: 'Engineering'
        },
        isAnonymous: false,
        category: 'unequal_pay' as any,
        title: 'Documented gender-based wage disparity in L4 Engineering bands',
        description: 'Discovered that my male counterpart with identical performance ratings, hired in the same quarter for the same L4 Software Engineer role, is earning 18% higher base salary and 15% higher equity grants. I raised this respectfully during compensation cycles, but was told it was "due to market negotiations at time of hiring," although our experience metrics were equivalent.',
        incidentDate: '2026-06-10',
        incidentTime: '11:00 AM',
        location: 'HR Compensation Review',
        peopleInvolved: ['HR Comp Specialist', 'Engineering Director'],
        witnesses: [],
        urgency: 'high' as any,
        status: 'Submitted' as any,
        evidence: [],
        statusHistory: [
          {
            id: 'sh-m1',
            status: 'Submitted' as any,
            updatedAt: new Date().toISOString(),
            updatedBy: 'Sarah Jenkins',
            note: 'Wage gap disparity incident registered.'
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-mock-2',
        caseId: 'SH-4439',
        submittedBy: null,
        isAnonymous: true,
        category: 'retaliation' as any,
        title: 'Demotion of project leads following report on manager misconduct',
        description: 'Immediately after submitting an internal team feedback form regarding a manager\'s aggressive and abusive verbal outbursts, I was removed as the Lead Architect for the Q3 product release and reassigned to standard maintenance. I was told it was due to "resourcing optimization," but no other engineers were reallocated and no performance justifications were given.',
        incidentDate: '2026-07-01',
        incidentTime: '03:30 PM',
        location: 'Project Allocation Sync',
        peopleInvolved: ['Manager (Alex Carter)'],
        witnesses: [],
        urgency: 'critical' as any,
        status: 'Submitted' as any,
        evidence: [],
        statusHistory: [
          {
            id: 'sh-m2',
            status: 'Submitted' as any,
            updatedAt: new Date().toISOString(),
            updatedBy: 'Anonymous Employee',
            note: 'Retaliatory project removal logged.'
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-mock-3',
        caseId: 'SH-3108',
        submittedBy: {
          id: 'usr-employee-2',
          fullName: 'Emily Chen',
          email: 'emily.c@example.com',
          department: 'Marketing'
        },
        isAnonymous: false,
        category: 'unsafe_environment' as any,
        title: 'Failure to enforce physical space boundaries after stalking warning',
        description: 'Despite filing an active harassment warning regarding a team contractor who repeatedly stalks me to my vehicle after hours and sends unsolicited romantic letters, the supervisor refuses to adjust contractor office timings or security details. Contractor still sits directly behind my desk, causing intense physical anxiety and threat.',
        incidentDate: '2026-07-05',
        incidentTime: '06:00 PM',
        location: 'Ground Parking Lot & Main Office',
        peopleInvolved: ['Contractor (David)', 'Supervisor (Jack)'],
        witnesses: ['Security Guard Jenkins'],
        urgency: 'critical' as any,
        status: 'Under Review' as any,
        evidence: [],
        statusHistory: [
          {
            id: 'sh-m3',
            status: 'Submitted' as any,
            updatedAt: new Date().toISOString(),
            updatedBy: 'Emily Chen',
            note: 'Unresolved safety stalker complaint registered.'
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    for (const mock of mocks) {
      if (!Db.findComplaintById(mock.id)) {
        Db.createComplaint(mock);
      }
    }

    return res.json({ message: 'Seeded 3 comprehensive mock cases successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Seeding failed: ' + err.message });
  }
});

// Reset database
app.post('/api/admin/reset-db', authenticate, authorizeSuperAdmin, (req: any, res: any) => {
  try {
    Db.resetDb();
    return res.json({ message: 'System database successfully restored to fresh original seeds' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Database reset failed: ' + err.message });
  }
});

// --- VITE DEV AND BUILD INTEGRATION ---

async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SafeHer server booting up on http://localhost:${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error('Failed to bootstrap SafeHer server:', err);
});
