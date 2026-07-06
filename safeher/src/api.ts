import { User, Complaint, EvidenceItem, AIAnalysisResponse, UserRole } from './types.js';

const API_BASE = '/api';

export class ApiClient {
  static getToken(): string | null {
    return localStorage.getItem('safeher_token');
  }

  static setToken(token: string) {
    localStorage.setItem('safeher_token', token);
  }

  static clearToken() {
    localStorage.removeItem('safeher_token');
  }

  static logout() {
    this.clearToken();
  }

  static getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  // --- AUTH SERVICES ---
  static async register(payload: any): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    this.setToken(data.token);
    return data;
  }

  static async login(payload: any): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Authentication failed');
    this.setToken(data.token);
    return data;
  }

  static async getMe(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to authenticate session');
    return data.user;
  }

  // --- COMPLAINTS SERVICES ---
  static async listComplaints(): Promise<Complaint[]> {
    const res = await fetch(`${API_BASE}/complaints`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch case list');
    return data.complaints;
  }

  static async getComplaint(id: string): Promise<Complaint> {
    const res = await fetch(`${API_BASE}/complaints/${id}`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch case details');
    return data.complaint;
  }

  static async createComplaint(payload: any): Promise<Complaint> {
    // Inject user token if logged in but reporting with identity
    const p = { ...payload, userToken: this.getToken() };
    const res = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit report');
    return data.complaint;
  }

  static async updateComplaint(id: string, payload: { status?: string; note?: string; assignedToId?: string; adminNotes?: string }): Promise<Complaint> {
    const res = await fetch(`${API_BASE}/complaints/${id}/update`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update case');
    return data.complaint;
  }

  static async reopenComplaint(id: string, note?: string): Promise<Complaint> {
    const res = await fetch(`${API_BASE}/complaints/${id}/reopen`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ note }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to reopen case');
    return data.complaint;
  }

  // --- SECURE VAULT SERVICES ---
  static async uploadEvidence(payload: { fileName: string; fileType: string; fileUrl: string; size: string; complaintId?: string }): Promise<EvidenceItem> {
    const res = await fetch(`${API_BASE}/evidence/upload`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to secure upload');
    return data.evidenceItem;
  }

  static async listEvidence(): Promise<EvidenceItem[]> {
    const res = await fetch(`${API_BASE}/evidence`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to retrieve vault logs');
    return data.vault;
  }

  static async deleteEvidence(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/evidence/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete file');
  }

  // --- AI COUNSELOR SERVICES ---
  static async sendChatMessage(messages: { role: 'user' | 'model'; content: string }[]): Promise<string> {
    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'AI request failed');
    return data.response;
  }

  static async analyzeDraft(draftText: string): Promise<AIAnalysisResponse> {
    const res = await fetch(`${API_BASE}/ai/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draftText }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'AI Analysis failed');
    return data.analysis;
  }

  // --- PUBLIC RESOURCES ---
  static async getResources(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/resources`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load handbook resources');
    return data.resources;
  }

  // --- REVIEWERS LIST ---
  static async listReviewers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/admin/reviewers`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch reviewer directory');
    return data.reviewers;
  }

  // --- MASTER ADMIN OVERALL CONTROLS ---

  static async directLogin(role?: string, email?: string): Promise<{ token: string; user: User }> {
    const params = new URLSearchParams();
    if (role) params.append('role', role);
    if (email) params.append('email', email);

    const res = await fetch(`${API_BASE}/auth/direct-login?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Direct access auth failed');
    this.setToken(data.token);
    return data;
  }

  static async adminListUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch users list');
    return data.users;
  }

  static async adminCreateUser(payload: any): Promise<User> {
    const res = await fetch(`${API_BASE}/admin/users`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create user account');
    return data.user;
  }

  static async adminUpdateUserRole(id: string, role: string): Promise<User> {
    const res = await fetch(`${API_BASE}/admin/users/${id}/update-role`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ role }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update user role');
    return data.user;
  }

  static async adminDeleteUser(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/users/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete user account');
  }

  static async adminDeleteComplaint(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/complaints/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to hard delete case file');
  }

  static async adminGetSystemConfig(): Promise<any> {
    const res = await fetch(`${API_BASE}/admin/system-config`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load system configuration');
    return data.config;
  }

  static async adminUpdateSystemConfig(config: any): Promise<any> {
    const res = await fetch(`${API_BASE}/admin/system-config`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(config),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save system configuration');
    return data.config;
  }

  static async adminSeedMockCases(): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/seed-cases`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to seed mockup incidents');
  }

  static async adminResetDatabase(): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/reset-db`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to reset system database');
  }

  static async listCategories(): Promise<{ key: string; label: string; isActive: boolean }[]> {
    const res = await fetch(`${API_BASE}/public/categories`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch categories');
    return data.categories;
  }
}
