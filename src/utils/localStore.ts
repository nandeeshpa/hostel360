// Local storage utility for offline/local mode persistence
// Stores users, auth session, and leave requests, plus shared module data

export type Role = 'student' | 'warden' | 'parent';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  password: string; // stored in local only
  role: Role;
  hostelBlock?: string;
  roomNumber?: string;
  childName?: string;
  registerNumber?: string;
}

export interface StoredLeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  reason: string;
  fromDate: string;
  toDate: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  type: string;
  description?: string;
  createdAt: string;
}

// Mess Feedback
export interface StoredFeedback {
  id: string;
  studentId?: string;
  studentName: string;
  mealType: string;
  rating: number;
  comment: string;
  date: string;
}

export interface StoredPrebooking {
  id: string;
  studentId: string;
  studentName: string;
  mealType: string;
  date: string;
  preferences: string;
}

// Emergency Alerts
export interface StoredEmergencyAlert {
  id: string;
  type: 'medical' | 'fire' | 'security' | 'other';
  description: string;
  location: string;
  reportedBy: string;
  timestamp: string;
  status: 'active' | 'resolved' | 'responding';
  priority: 'low' | 'medium' | 'high' | 'critical';
}

// Notices
export interface StoredNotice {
  id: string;
  title: string;
  content: string;
  category: 'general' | 'urgent' | 'academic' | 'maintenance' | 'event';
  priority: 'low' | 'medium' | 'high';
  publishedBy: string;
  publishedDate: string;
  expiryDate?: string;
  isPinned: boolean;
  views: number;
  targetAudience: 'all' | 'students' | 'wardens' | 'parents';
}

const KEYS = {
  users: 'shms_users',
  authUser: 'shms_auth_user',
  leave: 'shms_leave_requests',
  feedbacks: 'shms_feedbacks',
  prebookings: 'shms_prebookings',
  alerts: 'shms_alerts',
  notices: 'shms_notices',
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Users/auth
export function ensureDefaultUsers(): void {
  const existing = readJSON<StoredUser[]>(KEYS.users, []);
  if (existing.length > 0) return;
  const defaults: StoredUser[] = [
    {
      id: 'u-student',
      name: 'John Doe',
      email: 'student@hostel.com',
      password: 'password123',
      role: 'student',
      hostelBlock: 'A',
      roomNumber: '101',
      registerNumber: 'STU001',
    },
    {
      id: 'u-warden',
      name: 'Warden Smith',
      email: 'warden@hostel.com',
      password: 'password123',
      role: 'warden',
      hostelBlock: 'A',
    },
    {
      id: 'u-parent',
      name: 'Parent Johnson',
      email: 'parent@hostel.com',
      password: 'password123',
      role: 'parent',
      childName: 'John Doe',
    },
  ];
  writeJSON(KEYS.users, defaults);
}

export function getUsers(): StoredUser[] {
  return readJSON<StoredUser[]>(KEYS.users, []);
}

export function saveUsers(users: StoredUser[]): void {
  writeJSON(KEYS.users, users);
}

export function getAuthUser(): Omit<StoredUser, 'password'> | null {
  return readJSON<Omit<StoredUser, 'password'> | null>(KEYS.authUser, null);
}

export function setAuthUser(user: Omit<StoredUser, 'password'> | null): void {
  writeJSON(KEYS.authUser, user);
}

export function createUser(user: Omit<StoredUser, 'id'>): Omit<StoredUser, 'password'> {
  const users = getUsers();
  const id = `u-${Date.now()}`;
  const newUser: StoredUser = { id, ...user } as StoredUser;
  users.push(newUser);
  saveUsers(users);
  const { password, ...publicUser } = newUser;
  return publicUser;
}

export function findUserByEmail(email: string): StoredUser | undefined {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
}

// Leave requests
export function getLeaveRequests(): StoredLeaveRequest[] {
  return readJSON<StoredLeaveRequest[]>(KEYS.leave, []);
}

export function setLeaveRequests(reqs: StoredLeaveRequest[]): void {
  writeJSON(KEYS.leave, reqs);
}

export function addLeaveRequest(req: Omit<StoredLeaveRequest, 'id' | 'createdAt' | 'status' | 'appliedDate'> & { status?: StoredLeaveRequest['status']; appliedDate?: string }): StoredLeaveRequest {
  const list = getLeaveRequests();
  const newReq: StoredLeaveRequest = {
    id: `${Date.now()}`,
    createdAt: new Date().toISOString(),
    appliedDate: req.appliedDate || new Date().toISOString().split('T')[0],
    status: req.status || 'pending',
    ...req,
  };
  list.push(newReq);
  setLeaveRequests(list);
  return newReq;
}

export function updateLeaveStatus(id: string, status: StoredLeaveRequest['status']): void {
  const list = getLeaveRequests().map(r => (r.id === id ? { ...r, status } : r));
  setLeaveRequests(list);
}

// Mess Feedback & Prebookings
export function getFeedbacks(): StoredFeedback[] {
  return readJSON<StoredFeedback[]>(KEYS.feedbacks, []);
}

export function setFeedbacks(items: StoredFeedback[]): void {
  writeJSON(KEYS.feedbacks, items);
}

export function addFeedback(item: Omit<StoredFeedback, 'id' | 'date'> & { date?: string }): StoredFeedback {
  const list = getFeedbacks();
  const newItem: StoredFeedback = {
    id: `${Date.now()}`,
    date: item.date || new Date().toISOString().split('T')[0],
    ...item,
  };
  list.push(newItem);
  setFeedbacks(list);
  return newItem;
}

export function getPrebookings(): StoredPrebooking[] {
  return readJSON<StoredPrebooking[]>(KEYS.prebookings, []);
}

export function setPrebookings(items: StoredPrebooking[]): void {
  writeJSON(KEYS.prebookings, items);
}

export function addPrebooking(item: Omit<StoredPrebooking, 'id'>): StoredPrebooking {
  const list = getPrebookings();
  const newItem: StoredPrebooking = { id: `${Date.now()}`, ...item };
  list.push(newItem);
  setPrebookings(list);
  return newItem;
}

// Emergency Alerts
export function getAlerts(): StoredEmergencyAlert[] {
  return readJSON<StoredEmergencyAlert[]>(KEYS.alerts, []);
}

export function setAlerts(items: StoredEmergencyAlert[]): void {
  writeJSON(KEYS.alerts, items);
}

export function addAlert(item: Omit<StoredEmergencyAlert, 'id' | 'timestamp' | 'status' | 'priority'> & { status?: StoredEmergencyAlert['status']; priority?: StoredEmergencyAlert['priority']; timestamp?: string }): StoredEmergencyAlert {
  const list = getAlerts();
  const newItem: StoredEmergencyAlert = {
    id: `${Date.now()}`,
    timestamp: item.timestamp || new Date().toLocaleString(),
    status: item.status || 'active',
    priority: item.priority || 'high',
    ...item,
  };
  list.unshift(newItem);
  setAlerts(list);
  return newItem;
}

export function updateAlertStatus(id: string, status: StoredEmergencyAlert['status']): void {
  const list = getAlerts().map(a => (a.id === id ? { ...a, status } : a));
  setAlerts(list);
}

// Notices
export function getNotices(): StoredNotice[] {
  return readJSON<StoredNotice[]>(KEYS.notices, []);
}

export function setNotices(items: StoredNotice[]): void {
  writeJSON(KEYS.notices, items);
}

export function addNotice(item: Omit<StoredNotice, 'id' | 'publishedDate' | 'views' | 'isPinned'> & { publishedDate?: string; views?: number; isPinned?: boolean }): StoredNotice {
  const list = getNotices();
  const newItem: StoredNotice = {
    id: `${Date.now()}`,
    publishedDate: item.publishedDate || new Date().toISOString().split('T')[0],
    views: item.views ?? 0,
    isPinned: item.isPinned ?? false,
    ...item,
  };
  list.unshift(newItem);
  setNotices(list);
  return newItem;
}

export function toggleNoticePin(id: string): void {
  const list = getNotices().map(n => (n.id === id ? { ...n, isPinned: !n.isPinned } : n));
  setNotices(list);
}

export function incrementNoticeViews(id: string): void {
  const list = getNotices().map(n => (n.id === id ? { ...n, views: n.views + 1 } : n));
  setNotices(list);
}
