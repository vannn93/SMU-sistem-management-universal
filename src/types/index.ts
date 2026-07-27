export type UserRole = 
  | 'super_admin'
  | 'direktur'
  | 'manager'
  | 'admin_keuangan'
  | 'admin_akademik'
  | 'tutor'
  | 'orang_tua';

export type AppTab = 
  | 'dashboard'
  | 'academic_students'
  | 'academic_programs'
  | 'academic_grades'
  | 'finance_autobilling'
  | 'finance_cashexpense'
  | 'finance_budget'
  | 'finance_reports'
  | 'hrms_payroll'
  | 'hrms_tutorhonor'
  | 'inventory_assets'
  | 'whatsapp_reminders'
  | 'system_audit'
  | 'system_users'
  | 'user_management';

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  fullName: string;
  email: string;
  role: UserRole;
  branch: string;
  allowedModules: string[];
  createdAt: string;
}

export interface SystemUser {
  id: string;
  username: string;
  password: string;
  fullName: string;
  email?: string;
  role: UserRole;
  branch: string;
  allowedTabs: AppTab[];
  isSuperAdmin?: boolean;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
  linkedStudentId?: string;
  linkedStudentName?: string;
  parentPhone?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  branch: string;
  avatarUrl?: string;
  phone?: string;
  allowedTabs?: AppTab[];
  allowedModules?: string[];
  isSuperAdmin?: boolean;
  linkedStudentId?: string;
  linkedStudentName?: string;
  parentPhone?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  module: 'AMS' | 'FMS' | 'HRMS' | 'SYSTEM' | 'INVENTORY' | 'USER_MANAGEMENT';
  details: string;
  ipAddress: string;
}

// --- AMS (Academic Management System) ---

export type ProgramCategory = 'regular' | 'paket' | 'private';
export type AcademicLevel = 'TK' | 'SD' | 'SMP' | 'SMA' | 'Umum';

export interface ProgramMaster {
  id: string;
  code: string;
  name: string;
  category: ProgramCategory;
  level: AcademicLevel;
  monthlyFee: number; // for regular
  packageFee: number; // for package course
  privateHourlyFee: number; // for private
  sessionsCount?: number;
  description: string;
  isActive: boolean;
}

export type StudentStatus = 'active' | 'inactive' | 'graduated' | 'suspended';

export interface Student {
  id: string;
  studentIdNumber: string; // NIS / NISN
  fullName: string;
  level: AcademicLevel;
  programId: string;
  programName: string;
  branch: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  status: StudentStatus;
  enrollmentDate: string;
  hasBypassWaiver?: boolean; // Admin/Direktur waiver to release report card despite unpaid fees
}

export interface ClassSession {
  id: string;
  className: string;
  programId: string;
  tutorId: string;
  tutorName: string;
  daySchedule: string;
  timeSchedule: string;
  room: string;
  studentCount: number;
}

export interface ClassAttendance {
  id: string;
  sessionId: string;
  className: string;
  tutorId: string;
  tutorName: string;
  date: string;
  teachingHours: number; // e.g. 1.5 or 2
  status: 'completed' | 'cancelled' | 'substituted';
  studentsPresentCount: number;
  topicCovered: string;
}

export interface StudentGrade {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  semester: string;
  academicYear: string;
  assignmentScore: number;
  midScore: number;
  finalScore: number;
  finalGrade: string;
  notes: string;
}

export interface ReportCard {
  id: string;
  studentId: string;
  studentName: string;
  programName: string;
  semester: string;
  academicYear: string;
  issuedDate: string;
  grades: StudentGrade[];
  overallGPA: number;
  isLockedDueToPayment: boolean;
}

// --- FMS (Financial Management System) ---

export type InvoiceStatus = 'unpaid' | 'partial' | 'paid' | 'overdue' | 'refunded';
export type PaymentMethod = 'cash' | 'transfer' | 'qris' | 'virtual_account';

export interface InvoiceItem {
  id: string;
  description: string;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  parentPhone: string;
  programName: string;
  monthPeriod: string; // e.g., "Juli 2026"
  dueDate: string;
  issueDate: string;
  grossAmount: number;
  discountAmount: number; // Discount / Scholarship
  scholarshipName?: string;
  lateFeeAmount: number; // Denda keterlambatan
  netAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: InvoiceStatus;
  items: InvoiceItem[];
  paymentsHistory: PaymentRecord[];
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  paymentNumber: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  referenceNumber: string;
  receivedBy: string;
  notes?: string;
}

export type ExpenseCategory = 'operasional' | 'akademik' | 'marketing' | 'inventaris' | 'gaji_honor';

export interface ExpenseTransaction {
  id: string;
  transactionNumber: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentSource: 'kas_utama' | 'petty_cash' | 'bank_bca' | 'bank_mandiri';
  requestedBy: string;
  approvedBy?: string;
  receiptUrl?: string;
}

export interface PettyCashRecord {
  id: string;
  date: string;
  type: 'in' | 'out'; // in = topup from main cash, out = expense
  description: string;
  amount: number;
  balanceAfter: number;
  receiptNo?: string;
  handledBy: string;
}

export type BudgetStatus = 'draft' | 'pending_manager' | 'pending_direktur' | 'approved' | 'rejected' | 'disbursed';

export interface BudgetProposal {
  id: string;
  proposalNumber: string;
  title: string;
  department: 'Operasional' | 'Akademik' | 'Marketing' | 'HRD/General';
  proposedBy: string;
  dateProposed: string;
  totalAmount: number;
  status: BudgetStatus;
  managerApprovalDate?: string;
  managerNotes?: string;
  direkturApprovalDate?: string;
  direkturNotes?: string;
  items: { description: string; qty: number; unitPrice: number; total: number }[];
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: 'Buku & Modul' | 'Alat Tulis' | 'Elektronik & Komputer' | 'Seragam & Merchandise' | 'Fasilitas Kelas';
  stockQty: number;
  minStock: number;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  totalValue: number;
  lastRestockDate: string;
}

// --- HRMS (Human Resource Management System) ---

export type EmployeeRoleType = 'staff' | 'manager' | 'tutor' | 'admin';

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  roleType: EmployeeRoleType;
  position: string;
  email: string;
  phone: string;
  bankAccount: string;
  bankName: string;
  baseSalary: number; // Gaji Pokok
  allowances: number; // Tunjangan
  hourlyTutorRate: number; // Rate per jam/pertemuan (for tutors)
  status: 'active' | 'resigned';
  joinDate: string;
}

export interface TutorHonorRecord {
  id: string;
  tutorId: string;
  tutorName: string;
  periodMonth: string;
  totalClassesTaught: number;
  totalHoursTaught: number;
  ratePerHour: number;
  baseHonor: number;
  transportBonus: number;
  incentiveBonus: number;
  totalHonor: number;
  status: 'calculated' | 'approved' | 'paid';
  paidDate?: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  periodMonth: string;
  baseSalary: number;
  allowances: number;
  tutorHonorAmount: number; // Linked from TutorHonorRecord if tutor
  bonus: number;
  bpjsKesehatan: number;
  bpjsKetenagakerjaan: number;
  pph21Tax: number;
  netSalary: number;
  status: 'draft' | 'disbursed';
  disbursedDate?: string;
}

// --- WhatsApp Reminder ---

export interface WhatsAppTemplate {
  id: string;
  type: 'h_minus_5' | 'due_date' | 'overdue' | 'payment_receipt';
  title: string;
  templateText: string;
}

export interface WhatsAppLog {
  id: string;
  recipientName: string;
  phone: string;
  type: string;
  invoiceNumber: string;
  message: string;
  sentAt: string;
  status: 'sent' | 'failed' | 'queued';
}
