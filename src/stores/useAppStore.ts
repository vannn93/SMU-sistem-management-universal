import { create } from 'zustand';
import { writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebaseInit';
import { 
  UserProfile, SystemUser, AppTab, Student, ProgramMaster, 
  Invoice, ExpenseTransaction, PettyCashRecord, BudgetProposal, 
  InventoryItem, Employee, TutorHonorRecord, PayrollRecord, 
  AuditLog, WhatsAppLog, StudentGrade, WhatsAppTemplate, ClassAttendance 
} from '../types';
import { 
  subscribeToRealtimeCollections, 
  syncDataToFirebase, 
  getFirebaseLastSyncedTime 
} from '../lib/firebase';
import { 
  studentsRepository, 
  invoicesRepository, 
  expensesRepository, 
  pettyCashRepository, 
  budgetsRepository, 
  employeesRepository, 
  tutorHonorsRepository, 
  payrollsRepository, 
  inventoryRepository, 
  usersRepository, 
  programsRepository, 
  auditLogsRepository, 
  whatsAppLogsRepository,
  gradesRepository,
  whatsappTemplatesRepository,
  attendanceLogsRepository
} from '../repositories';
import { 
  INITIAL_USERS, INITIAL_PROGRAMS, INITIAL_STUDENTS, INITIAL_INVOICES, 
  INITIAL_EXPENSES, INITIAL_PETTY_CASH, INITIAL_BUDGETS, INITIAL_EMPLOYEES, 
  INITIAL_TUTOR_HONORS, INITIAL_PAYROLLS, INITIAL_INVENTORY, 
  INITIAL_AUDIT_LOGS, INITIAL_WHATSAPP_LOGS, ALL_TAB_IDS 
} from '../lib/mockData';
import { useToastStore } from './useToastStore';

export type ActiveTabType = AppTab | 'profile' | 'settings';

interface AppStoreState {
  // Navigation & User Session
  currentUser: UserProfile | null;
  currentView: 'landing' | 'login' | 'app';
  activeTab: ActiveTabType;
  userAllowedTabs: AppTab[];

  // Entities
  users: SystemUser[];
  students: Student[];
  programs: ProgramMaster[];
  invoices: Invoice[];
  expenses: ExpenseTransaction[];
  pettyCash: PettyCashRecord[];
  budgets: BudgetProposal[];
  employees: Employee[];
  tutorHonors: TutorHonorRecord[];
  payrolls: PayrollRecord[];
  inventory: InventoryItem[];
  auditLogs: AuditLog[];
  waLogs: WhatsAppLog[];
  attendanceLogs: ClassAttendance[];
  grades: StudentGrade[];
  whatsappTemplates: WhatsAppTemplate[];

  // Cloud Sync Status
  isCloudLoaded: boolean;
  isSyncing: boolean;
  lastSyncedTime: string | null;

  // Actions
  setCurrentUser: (user: UserProfile | null) => void;
  setCurrentView: (view: 'landing' | 'login' | 'app') => void;
  setActiveTab: (tab: ActiveTabType) => void;
  setUserAllowedTabs: (tabs: AppTab[]) => void;
  
  loginUser: (user: UserProfile, allowedTabs: AppTab[]) => void;
  logoutUser: () => void;

  // Cloud Sync
  initCloudData: () => Promise<void>;
  syncCurrentStateToCloud: () => Promise<void>;

  // Audit Logging Helper
  addAuditLog: (action: string, module: 'AMS' | 'FMS' | 'HRMS' | 'SYSTEM' | 'INVENTORY' | 'USER_MANAGEMENT', details: string) => void;

  // CRUD Operations
  // Students
  addStudent: (student: Student) => Promise<void>;
  updateStudent: (student: Student) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;

  // Attendance Logs
  addAttendanceLog: (log: ClassAttendance) => Promise<void>;
  updateAttendanceLog: (log: ClassAttendance) => Promise<void>;
  deleteAttendanceLog: (id: string) => Promise<void>;

  // Invoices
  addInvoice: (invoice: Invoice) => Promise<void>;
  updateInvoice: (invoice: Invoice) => Promise<void>;
  deleteInvoice: (id: string) => Promise<void>;

  // Expenses
  addExpense: (expense: ExpenseTransaction) => Promise<void>;
  updateExpense: (expense: ExpenseTransaction) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;

  // Budgets
  addBudget: (budget: BudgetProposal) => Promise<void>;
  updateBudget: (budget: BudgetProposal) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;

  // Employees
  addEmployee: (employee: Employee) => Promise<void>;
  updateEmployee: (employee: Employee) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;

  // Payrolls
  addPayroll: (payroll: PayrollRecord) => Promise<void>;
  updatePayroll: (payroll: PayrollRecord) => Promise<void>;
  deletePayroll: (id: string) => Promise<void>;
  disbursePayroll: (id: string) => Promise<void>;

  // Tutor Honors
  addTutorHonor: (honor: TutorHonorRecord) => Promise<void>;
  updateTutorHonor: (honor: TutorHonorRecord) => Promise<void>;
  deleteTutorHonor: (id: string) => Promise<void>;

  // Inventory
  addInventoryItem: (item: InventoryItem) => Promise<void>;
  updateInventoryItem: (item: InventoryItem) => Promise<void>;
  deleteInventoryItem: (id: string) => Promise<void>;

  // Users
  addUser: (user: SystemUser) => Promise<void>;
  updateUser: (user: SystemUser) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;

  // Programs
  addProgram: (program: ProgramMaster) => Promise<void>;
  updateProgram: (program: ProgramMaster) => Promise<void>;
  deleteProgram: (id: string) => Promise<void>;

  addGrade: (grade: StudentGrade) => Promise<void>;
  updateGrade: (grade: StudentGrade) => Promise<void>;
  deleteGrade: (id: string) => Promise<void>;

  addWhatsappTemplate: (template: WhatsAppTemplate) => Promise<void>;
  updateWhatsappTemplate: (template: WhatsAppTemplate) => Promise<void>;
  deleteWhatsappTemplate: (id: string) => Promise<void>;

  // Reset & Admin Operations
  resetAuditLogs: () => Promise<void>;
  factoryResetDatabase: () => Promise<void>;
  loadDemoData: () => Promise<void>;
}

let realtimeUnsubscriber: (() => void) | null = null;

export const useAppStore = create<AppStoreState>((set, get) => ({
  // Navigation & User Session
  currentUser: (() => {
    const saved = sessionStorage.getItem('USWAH_CURRENT_USER');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  })(),
  currentView: (() => {
    const saved = sessionStorage.getItem('USWAH_CURRENT_USER');
    return saved ? 'app' : 'landing';
  })(),
  activeTab: (() => {
    const saved = sessionStorage.getItem('USWAH_ACTIVE_TAB');
    return (saved as ActiveTabType) || 'dashboard';
  })(),
  userAllowedTabs: (() => {
    const saved = sessionStorage.getItem('USWAH_USER_TABS');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return ALL_TAB_IDS;
  })(),

  // Local Storage initialized entities (fallback)
  users: (() => {
    const saved = localStorage.getItem('USWAH_USERS');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  })(),
  students: (() => {
    const saved = localStorage.getItem('USWAH_STUDENTS');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  })(),
  programs: (() => {
    const saved = localStorage.getItem('USWAH_PROGRAMS');
    return saved ? JSON.parse(saved) : INITIAL_PROGRAMS;
  })(),
  invoices: (() => {
    const saved = localStorage.getItem('USWAH_INVOICES');
    return saved ? JSON.parse(saved) : INITIAL_INVOICES;
  })(),
  expenses: (() => {
    const saved = localStorage.getItem('USWAH_EXPENSES');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  })(),
  pettyCash: (() => {
    const saved = localStorage.getItem('USWAH_PETTY_CASH');
    return saved ? JSON.parse(saved) : INITIAL_PETTY_CASH;
  })(),
  budgets: (() => {
    const saved = localStorage.getItem('USWAH_BUDGETS');
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  })(),
  employees: (() => {
    const saved = localStorage.getItem('USWAH_EMPLOYEES');
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  })(),
  tutorHonors: (() => {
    const saved = localStorage.getItem('USWAH_TUTOR_HONORS');
    return saved ? JSON.parse(saved) : INITIAL_TUTOR_HONORS;
  })(),
  payrolls: (() => {
    const saved = localStorage.getItem('USWAH_PAYROLLS');
    return saved ? JSON.parse(saved) : INITIAL_PAYROLLS;
  })(),
  inventory: (() => {
    const saved = localStorage.getItem('USWAH_INVENTORY');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  })(),
  auditLogs: (() => {
    const saved = localStorage.getItem('USWAH_AUDIT_LOGS');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  })(),
  grades: (() => {
    const saved = localStorage.getItem('USWAH_GRADES');
    return saved ? JSON.parse(saved) : [];
  })(),
  whatsappTemplates: (() => {
    const saved = localStorage.getItem('USWAH_TEMPLATES');
    return saved ? JSON.parse(saved) : [];
  })(),
  waLogs: (() => {
    const saved = localStorage.getItem('USWAH_WA_LOGS');
    return saved ? JSON.parse(saved) : INITIAL_WHATSAPP_LOGS;
  })(),
  attendanceLogs: (() => {
    const saved = localStorage.getItem('USWAH_ATTENDANCE');
    return saved ? JSON.parse(saved) : [];
  })(),

  // Cloud Sync
  isCloudLoaded: false,
  isSyncing: false,
  lastSyncedTime: getFirebaseLastSyncedTime(),

  // Actions
  setCurrentUser: (user) => {
    if (user) sessionStorage.setItem('USWAH_CURRENT_USER', JSON.stringify(user));
    else sessionStorage.removeItem('USWAH_CURRENT_USER');
    set({ currentUser: user });
  },

  setCurrentView: (view) => set({ currentView: view }),

  setActiveTab: (tab) => {
    sessionStorage.setItem('USWAH_ACTIVE_TAB', tab);
    set({ activeTab: tab });
  },

  setUserAllowedTabs: (tabs) => {
    sessionStorage.setItem('USWAH_USER_TABS', JSON.stringify(tabs));
    set({ userAllowedTabs: tabs });
  },

  loginUser: (user, allowedTabs) => {
    sessionStorage.setItem('USWAH_CURRENT_USER', JSON.stringify(user));
    sessionStorage.setItem('USWAH_USER_TABS', JSON.stringify(allowedTabs));
    sessionStorage.setItem('USWAH_ACTIVE_TAB', 'dashboard');
    set({
      currentUser: user,
      userAllowedTabs: allowedTabs,
      activeTab: 'dashboard',
      currentView: 'app'
    });
    get().addAuditLog('LOGIN', 'SYSTEM', `User ${user.name} (${user.role}) berhasil masuk ke sistem.`);
    useToastStore.getState().addToast({
      type: 'success',
      title: `Selamat datang, ${user.name}!`,
      message: `Role Anda: ${user.role.toUpperCase()}`
    });
  },

  logoutUser: () => {
    const user = get().currentUser;
    if (user) {
      get().addAuditLog('LOGOUT', 'SYSTEM', `User ${user.name} (${user.role}) keluar dari sistem.`);
    }
    sessionStorage.removeItem('USWAH_CURRENT_USER');
    sessionStorage.removeItem('USWAH_USER_TABS');
    sessionStorage.removeItem('USWAH_ACTIVE_TAB');
    set({
      currentUser: null,
      userAllowedTabs: ALL_TAB_IDS,
      currentView: 'landing',
      activeTab: 'dashboard'
    });
    useToastStore.getState().addToast({
      type: 'info',
      title: 'Sudah Logout',
      message: 'Anda telah keluar dari aplikasi SIM.'
    });
  },

  // Audit Logging
  addAuditLog: async (action, module, details) => {
    try {

      const user = get().currentUser;
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const logId = `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

      const newLog: AuditLog = {
      id: logId,
      timestamp: now,
      userId: user ? user.id : 'system',
      userName: user ? `${user.name} (${user.role.toUpperCase()})` : 'System',
      role: user ? user.role : 'super_admin',
      action,
      module,
      details: `${details} [Browser: ${navigator.userAgent.substring(0, 50)}...]`,
      ipAddress: '127.0.0.1'
      };

      const updated = [newLog, ...get().auditLogs];
      set({ auditLogs: updated });
      localStorage.setItem('USWAH_AUDIT_LOGS', JSON.stringify(updated));

      // Save directly to Firestore auditLogs collection
      try {
      await auditLogsRepository.add(newLog, user ? user.id : 'system');
      } catch (err) {
      console.warn('Audit log write error:', err);
      }
    } catch (error: any) {
      console.error('addAuditLog error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Manual sync function
  syncCurrentStateToCloud: async () => {
    try {

      const state = get();
      set({ isSyncing: true });
      const payload = {
      users: state.users,
      students: state.students,
      programs: state.programs,
      invoices: state.invoices,
      expenses: state.expenses,
      pettyCash: state.pettyCash,
      budgets: state.budgets,
      employees: state.employees,
      tutorHonors: state.tutorHonors,
      payrolls: state.payrolls,
      inventory: state.inventory,
      auditLogs: state.auditLogs,
      whatsAppLogs: state.waLogs,
      grades: state.grades,
      whatsappTemplates: state.whatsappTemplates
      };

      const res = await syncDataToFirebase(payload, state.currentUser?.id || 'system');
      set({
      isSyncing: false,
      lastSyncedTime: res.lastSyncedAt || getFirebaseLastSyncedTime()
      });
    } catch (error: any) {
      console.error('syncCurrentStateToCloud error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Operasi Gagal', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Initialize Cloud Realtime Listeners
  initCloudData: async () => {
    try {

      if (realtimeUnsubscriber) {
      realtimeUnsubscriber();
      }

      realtimeUnsubscriber = subscribeToRealtimeCollections((payload) => {
      set((state) => ({
      users: payload.users || state.users,
      students: payload.students || state.students,
      programs: payload.programs || state.programs,
      invoices: payload.invoices || state.invoices,
      expenses: payload.expenses || state.expenses,
      pettyCash: payload.pettyCash || state.pettyCash,
      budgets: payload.budgets || state.budgets,
      employees: payload.employees || state.employees,
      tutorHonors: payload.tutorHonors || state.tutorHonors,
      payrolls: payload.payrolls || state.payrolls,
      inventory: payload.inventory || state.inventory,
      auditLogs: payload.auditLogs || state.auditLogs,
      waLogs: payload.whatsAppLogs || state.waLogs,
      attendanceLogs: payload.attendanceLogs || state.attendanceLogs,
      grades: payload.grades || state.grades,
      whatsappTemplates: payload.whatsappTemplates || state.whatsappTemplates,
      isCloudLoaded: true,
      lastSyncedTime: getFirebaseLastSyncedTime()
      }));

      // Cache locally
      if (payload.students) localStorage.setItem('USWAH_STUDENTS', JSON.stringify(payload.students));
      if (payload.invoices) localStorage.setItem('USWAH_INVOICES', JSON.stringify(payload.invoices));
      if (payload.expenses) localStorage.setItem('USWAH_EXPENSES', JSON.stringify(payload.expenses));
      if (payload.employees) localStorage.setItem('USWAH_EMPLOYEES', JSON.stringify(payload.employees));
      if (payload.inventory) localStorage.setItem('USWAH_INVENTORY', JSON.stringify(payload.inventory));
      if (payload.users) localStorage.setItem('USWAH_USERS', JSON.stringify(payload.users));
      if (payload.grades) localStorage.setItem('USWAH_GRADES', JSON.stringify(payload.grades));
      if (payload.whatsappTemplates) localStorage.setItem('USWAH_TEMPLATES', JSON.stringify(payload.whatsappTemplates));
      if (payload.programs) localStorage.setItem('USWAH_PROGRAMS', JSON.stringify(payload.programs));
      });
    } catch (error: any) {
      console.error('initCloudData error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Operasi Gagal', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // CRUD Operations with Document-Level Firestore Repositories
  // Students
  addStudent: async (student) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const savedDoc = await studentsRepository.add(student, userId);
      get().addAuditLog('CREATE_STUDENT', 'AMS', `Siswa baru ditambahkan: ${student.fullName} (${student.studentIdNumber})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Siswa Ditambahkan', message: student.fullName });
    } catch (error: any) {
      console.error('addStudent error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateStudent: async (student) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await studentsRepository.update(student, userId);
      get().addAuditLog('UPDATE_STUDENT', 'AMS', `Data siswa diperbarui: ${student.fullName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Data Siswa Diperbarui', message: student.fullName });
    } catch (error: any) {
      console.error('updateStudent error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteStudent: async (id) => {
    console.log('DEBUG: studentsRepository:', studentsRepository);
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().students.find(s => s.id === id);
      await studentsRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_STUDENT', 'AMS', `Siswa dihapus: ${target?.fullName || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Siswa Dihapus', message: target?.fullName || id });
    } catch (error: any) {
      console.error('deleteStudent error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Attendance Logs
  addAttendanceLog: async (log) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await attendanceLogsRepository.add(log, userId);
      get().addAuditLog('CREATE_ATTENDANCE_LOG', 'AMS', `Presensi tutor ditambahkan: ${log.tutorName} - ${log.className}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Presensi Ditambahkan', message: log.className });
    } catch (error: any) {
      console.error('addAttendanceLog error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateAttendanceLog: async (log) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await attendanceLogsRepository.update(log, userId);
      get().addAuditLog('UPDATE_ATTENDANCE_LOG', 'AMS', `Presensi diupdate: ${log.tutorName} - ${log.className}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Presensi Diupdate', message: log.className });
    } catch (error: any) {
      console.error('updateAttendanceLog error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Mengupdate Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteAttendanceLog: async (id) => {
    try {
      const userId = get().currentUser?.id || 'system';
      const target = get().attendanceLogs.find(l => l.id === id);
      await attendanceLogsRepository.hardDelete(id);
      get().addAuditLog('DELETE_ATTENDANCE_LOG', 'AMS', `Presensi dihapus: ${target?.tutorName || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Presensi Dihapus', message: target?.tutorName || id });
    } catch (error: any) {
      console.error('deleteAttendanceLog error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Invoices
  addInvoice: async (invoice) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await invoicesRepository.add(invoice, userId);
      get().addAuditLog('CREATE_INVOICE', 'FMS', `Tagihan dibuat: ${invoice.invoiceNumber} (${invoice.studentName})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Tagihan Dibuat', message: invoice.invoiceNumber });
    } catch (error: any) {
      console.error('addInvoice error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateInvoice: async (invoice) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await invoicesRepository.update(invoice, userId);
      get().addAuditLog('UPDATE_INVOICE', 'FMS', `Status tagihan diperbarui: ${invoice.invoiceNumber} -> ${invoice.status}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Tagihan Diperbarui', message: invoice.invoiceNumber });
    } catch (error: any) {
      console.error('updateInvoice error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteInvoice: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().invoices.find(i => i.id === id);
      await invoicesRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_INVOICE', 'FMS', `Tagihan dihapus: ${target?.invoiceNumber || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Tagihan Dihapus', message: target?.invoiceNumber || id });
    } catch (error: any) {
      console.error('deleteInvoice error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Expenses
  addExpense: async (expense) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await expensesRepository.add(expense, userId);
      get().addAuditLog('CREATE_EXPENSE', 'FMS', `Pengeluaran dicatat: Rp ${expense.amount.toLocaleString('id-ID')} (${expense.category})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Pengeluaran Dicatat', message: expense.description });
    } catch (error: any) {
      console.error('addExpense error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateExpense: async (expense) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await expensesRepository.update(expense, userId);
      get().addAuditLog('UPDATE_EXPENSE', 'FMS', `Pengeluaran diperbarui: ${expense.description}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Pengeluaran Diperbarui', message: expense.description });
    } catch (error: any) {
      console.error('updateExpense error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteExpense: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().expenses.find(e => e.id === id);
      await expensesRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_EXPENSE', 'FMS', `Pengeluaran dihapus: ${target?.description || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Pengeluaran Dihapus', message: target?.description || id });
    } catch (error: any) {
      console.error('deleteExpense error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Budgets
  addBudget: async (budget) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await budgetsRepository.add(budget, userId);
      get().addAuditLog('CREATE_BUDGET', 'FMS', `Pengajuan anggaran dibuat: ${budget.proposalNumber} (${budget.title})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Proposal Anggaran Dibuat', message: budget.proposalNumber });
    } catch (error: any) {
      console.error('addBudget error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateBudget: async (budget) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await budgetsRepository.update(budget, userId);
      get().addAuditLog('UPDATE_BUDGET', 'FMS', `Status anggaran diperbarui: ${budget.proposalNumber} -> ${budget.status}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Status Anggaran Diperbarui', message: budget.proposalNumber });
    } catch (error: any) {
      console.error('updateBudget error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteBudget: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().budgets.find(b => b.id === id);
      await budgetsRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_BUDGET', 'FMS', `Pengajuan anggaran dihapus: ${target?.proposalNumber || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Anggaran Dihapus', message: target?.proposalNumber || id });
    } catch (error: any) {
      console.error('deleteBudget error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Employees
  addEmployee: async (employee) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await employeesRepository.add(employee, userId);
      get().addAuditLog('CREATE_EMPLOYEE', 'HRMS', `Pegawai baru ditambahkan: ${employee.fullName} (${employee.employeeCode})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Pegawai Ditambahkan', message: employee.fullName });
    } catch (error: any) {
      console.error('addEmployee error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateEmployee: async (employee) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await employeesRepository.update(employee, userId);
      get().addAuditLog('UPDATE_EMPLOYEE', 'HRMS', `Data pegawai diperbarui: ${employee.fullName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Data Pegawai Diperbarui', message: employee.fullName });
    } catch (error: any) {
      console.error('updateEmployee error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteEmployee: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().employees.find(e => e.id === id);
      await employeesRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_EMPLOYEE', 'HRMS', `Pegawai dihapus: ${target?.fullName || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Pegawai Dihapus', message: target?.fullName || id });
    } catch (error: any) {
      console.error('deleteEmployee error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Payrolls
  addPayroll: async (payroll) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await payrollsRepository.add(payroll, userId);
      get().addAuditLog('CREATE_PAYROLL', 'HRMS', `Kalkulasi gaji dibuat: ${payroll.employeeName} (${payroll.periodMonth})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Slip Gaji Dibuat', message: payroll.employeeName });
    } catch (error: any) {
      console.error('addPayroll error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updatePayroll: async (payroll) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await payrollsRepository.update(payroll, userId);
      get().addAuditLog('UPDATE_PAYROLL', 'HRMS', `Payroll diperbarui: ${payroll.employeeName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Slip Gaji Diperbarui', message: payroll.employeeName });
    } catch (error: any) {
      console.error('updatePayroll error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deletePayroll: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().payrolls.find(p => p.id === id);
      await payrollsRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_PAYROLL', 'HRMS', `Record payroll dihapus: ${target?.employeeName || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Payroll Dihapus', message: target?.employeeName || id });
    } catch (error: any) {
      console.error('deletePayroll error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  disbursePayroll: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().payrolls.find(p => p.id === id);
      if (!target) return;

      const updatedPayroll: PayrollRecord = {
      ...target,
      status: 'disbursed',
      disbursedDate: new Date().toISOString().substring(0, 10)
      };

      await payrollsRepository.update(updatedPayroll, userId);

      const disburseExpense: ExpenseTransaction = {
      id: `exp-payroll-${Date.now()}`,
      transactionNumber: `EXP-PAYROLL-${Date.now().toString().slice(-4)}`,
      category: 'gaji_honor',
      amount: target.netSalary,
      paymentSource: 'kas_utama',
      date: new Date().toISOString().substring(0, 10),
      requestedBy: get().currentUser ? get().currentUser!.name : 'Admin System',
      description: `Disbursement otomatis dari modul HRMS Payroll: ${target.employeeName} (${target.periodMonth})`
      };

      await expensesRepository.add(disburseExpense, userId);

      get().addAuditLog('DISBURSE_PAYROLL', 'HRMS', `Gaji dicairkan: ${target.employeeName} (Rp ${target.netSalary.toLocaleString('id-ID')})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Gaji Berhasil Dibayarkan', message: target.employeeName });
    } catch (error: any) {
      console.error('disbursePayroll error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Mencairkan Gaji', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Tutor Honors
  addTutorHonor: async (honor) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await tutorHonorsRepository.add(honor, userId);
      get().addAuditLog('CREATE_TUTOR_HONOR', 'HRMS', `Kalkulasi honor tutor dibuat: ${honor.tutorName} (${honor.periodMonth})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Honor Tutor Dibuat', message: honor.tutorName });
    } catch (error: any) {
      console.error('addTutorHonor error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateTutorHonor: async (honor) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await tutorHonorsRepository.update(honor, userId);
      get().addAuditLog('UPDATE_TUTOR_HONOR', 'HRMS', `Record honor tutor diperbarui: ${honor.tutorName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Honor Tutor Diperbarui', message: honor.tutorName });
    } catch (error: any) {
      console.error('updateTutorHonor error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteTutorHonor: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().tutorHonors.find(th => th.id === id);
      await tutorHonorsRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_TUTOR_HONOR', 'HRMS', `Catatan honor tutor dihapus: ${target?.tutorName || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Record Honor Dihapus', message: target?.tutorName || id });
    } catch (error: any) {
      console.error('deleteTutorHonor error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Inventory
  addInventoryItem: async (item) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await inventoryRepository.add(item, userId);
      get().addAuditLog('CREATE_INVENTORY', 'INVENTORY', `Aset inventaris baru: ${item.name} (${item.code})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Aset Ditambahkan', message: item.name });
    } catch (error: any) {
      console.error('addInventoryItem error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateInventoryItem: async (item) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await inventoryRepository.update(item, userId);
      get().addAuditLog('UPDATE_INVENTORY', 'INVENTORY', `Aset inventaris diperbarui: ${item.name}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Aset Diperbarui', message: item.name });
    } catch (error: any) {
      console.error('updateInventoryItem error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteInventoryItem: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().inventory.find(i => i.id === id);
      await inventoryRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_INVENTORY', 'INVENTORY', `Aset inventaris dihapus: ${target?.name || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Aset Dihapus', message: target?.name || id });
    } catch (error: any) {
      console.error('deleteInventoryItem error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Users
  addUser: async (user) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await usersRepository.add(user, userId);
      get().addAuditLog('CREATE_USER', 'SYSTEM', `Pengguna sistem baru: ${user.fullName} (${user.role})`);
      useToastStore.getState().addToast({ type: 'success', title: 'Pengguna Ditambahkan', message: user.fullName });
    } catch (error: any) {
      console.error('addUser error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateUser: async (user) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await usersRepository.update(user, userId);
      get().addAuditLog('UPDATE_USER', 'SYSTEM', `Pengguna sistem diperbarui: ${user.fullName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Pengguna Diperbarui', message: user.fullName });
    } catch (error: any) {
      console.error('updateUser error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteUser: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().users.find(u => u.id === id);
      await usersRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_USER', 'SYSTEM', `Pengguna dihapus: ${target?.fullName || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Pengguna Dihapus', message: target?.fullName || id });
    } catch (error: any) {
      console.error('deleteUser error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  // Programs
  addProgram: async (program) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await programsRepository.add(program, userId);
      get().addAuditLog('CREATE_PROGRAM', 'AMS', `Program kursus baru: ${program.name}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Program Ditambahkan', message: program.name });
    } catch (error: any) {
      console.error('addProgram error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateProgram: async (program) => {
    try {

      const userId = get().currentUser?.id || 'system';
      await programsRepository.update(program, userId);
      get().addAuditLog('UPDATE_PROGRAM', 'AMS', `Program kursus diperbarui: ${program.name}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Program Diperbarui', message: program.name });
    } catch (error: any) {
      console.error('updateProgram error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteProgram: async (id) => {
    try {

      const userId = get().currentUser?.id || 'system';
      const target = get().programs.find(p => p.id === id);
      await programsRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_PROGRAM', 'AMS', `Program kursus dihapus: ${target?.name || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Program Dihapus', message: target?.name || id });
    } catch (error: any) {
      console.error('deleteProgram error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  
  addGrade: async (grade) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await gradesRepository.add(grade, userId);
      get().addAuditLog('CREATE_GRADE', 'AMS', `Nilai ditambahkan: ${grade.studentName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Nilai Ditambahkan', message: grade.studentName });
    } catch (error: any) {
      console.error('addGrade error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateGrade: async (grade) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await gradesRepository.update(grade, userId);
      get().addAuditLog('UPDATE_GRADE', 'AMS', `Nilai diperbarui: ${grade.studentName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Nilai Diperbarui', message: grade.studentName });
    } catch (error: any) {
      console.error('updateGrade error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteGrade: async (id) => {
    try {
      const userId = get().currentUser?.id || 'system';
      const target = get().grades.find(g => g.id === id);
      await gradesRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_GRADE', 'AMS', `Nilai dihapus: ${target?.studentName || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Nilai Dihapus', message: target?.studentName || id });
    } catch (error: any) {
      console.error('deleteGrade error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  addWhatsappTemplate: async (template) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await whatsappTemplatesRepository.add(template, userId);
      get().addAuditLog('CREATE_TEMPLATE', 'SYSTEM', `Template WA ditambahkan: ${template.title}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Template Ditambahkan', message: template.title });
    } catch (error: any) {
      console.error('addWhatsappTemplate error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateWhatsappTemplate: async (template) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await whatsappTemplatesRepository.update(template, userId);
      get().addAuditLog('UPDATE_TEMPLATE', 'SYSTEM', `Template WA diperbarui: ${template.title}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Template Diperbarui', message: template.title });
    } catch (error: any) {
      console.error('updateWhatsappTemplate error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteWhatsappTemplate: async (id) => {
    try {
      const userId = get().currentUser?.id || 'system';
      const target = get().whatsappTemplates.find(t => t.id === id);
      await whatsappTemplatesRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_TEMPLATE', 'SYSTEM', `Template WA dihapus: ${target?.title || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Template Dihapus', message: target?.title || id });
    } catch (error: any) {
      console.error('deleteWhatsappTemplate error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },


  // Reset Actions
  resetAuditLogs: async () => {
    try {
      const userId = get().currentUser?.id || 'system';
      const logs = get().auditLogs;
      
      if (logs.length > 0) {
        // Delete in batches of 500
        const MAX_BATCH_SIZE = 500;
        for (let i = 0; i < logs.length; i += MAX_BATCH_SIZE) {
          const batch = logs.slice(i, i + MAX_BATCH_SIZE);
          const fbBatch = writeBatch(db);
          for (const log of batch) {
            fbBatch.delete(auditLogsRepository.getDocRef(log.id));
          }
          await fbBatch.commit();
        }
      }

      const resetLog: AuditLog = {
        id: `aud-reset-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        userId,
        userName: get().currentUser ? `${get().currentUser!.name} (${get().currentUser!.role.toUpperCase()})` : 'System',
        role: get().currentUser ? get().currentUser!.role : 'super_admin',
        action: 'RESET_AUDIT_LOGS',
        module: 'SYSTEM',
        details: 'Seluruh rekam jejak Audit Trail telah dibersihkan oleh admin.',
        ipAddress: '127.0.0.1'
      };
      await auditLogsRepository.add(resetLog, userId);
      useToastStore.getState().addToast({ type: 'info', title: 'Audit Trail Dibersihkan', message: 'Hanya log pembersihan tersisa.' });
    } catch (error: any) {
      console.error('resetAuditLogs error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Operasi Gagal', message: error.message || 'Terjadi kesalahan' });
    }
  },

  factoryResetDatabase: async () => {
    try {
      const userId = get().currentUser?.id || 'system';
      
      // 1. Clear Firestore collections
      const repositories = [
        studentsRepository, invoicesRepository, expensesRepository, pettyCashRepository,
        budgetsRepository, employeesRepository, tutorHonorsRepository, payrollsRepository,
        inventoryRepository, usersRepository, programsRepository, auditLogsRepository,
        whatsAppLogsRepository, gradesRepository, whatsappTemplatesRepository
      ];

      for (const repo of repositories) {
        const allDocs = await repo.getAll(true); // Include deleted to ensure complete wipe
        if (allDocs.length > 0) {
          const MAX_BATCH_SIZE = 500;
          for (let i = 0; i < allDocs.length; i += MAX_BATCH_SIZE) {
            const batchDocs = allDocs.slice(i, i + MAX_BATCH_SIZE);
            const fbBatch = writeBatch(db);
            for (const doc of batchDocs) {
              fbBatch.delete(repo.getDocRef(doc.id));
            }
            await fbBatch.commit();
          }
        }
      }

      // 2. Clear local
      localStorage.clear();

      const resetLog: AuditLog = {
        id: `aud-factory-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        userId,
        userName: get().currentUser ? `${get().currentUser!.name} (${get().currentUser!.role.toUpperCase()})` : 'System',
        role: get().currentUser ? get().currentUser!.role : 'super_admin',
        action: 'CLEAR_ALL_DATABASE',
        module: 'SYSTEM',
        details: 'Seluruh database transaksi & operasional berhasil dikosongkan secara total oleh Admin.',
        ipAddress: '127.0.0.1'
      };

      set({
        users: INITIAL_USERS,
        programs: INITIAL_PROGRAMS,
        students: [],
        invoices: [],
        expenses: [],
        pettyCash: [],
        budgets: [],
        employees: [],
        tutorHonors: [],
        payrolls: [],
        inventory: [],
        waLogs: [],
        auditLogs: [resetLog]
      });

      // 3. Re-sync empty state
      await get().syncCurrentStateToCloud();
      useToastStore.getState().addToast({ type: 'warning', title: 'Database Dikosongkan', message: 'Semua data transaksi telah dibersihkan.' });
    } catch (error: any) {
      console.error('factoryResetDatabase error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Operasi Gagal', message: error.message || 'Terjadi kesalahan' });
    }
  },

  loadDemoData: async () => {
    const userId = get().currentUser?.id || 'system';
    const demoLog: AuditLog = {
      id: `aud-demo-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      userId,
      userName: get().currentUser ? `${get().currentUser!.name} (${get().currentUser!.role.toUpperCase()})` : 'System',
      role: get().currentUser ? get().currentUser!.role : 'super_admin',
      action: 'LOAD_DEMO_DATA',
      module: 'SYSTEM',
      details: 'Data sampel demo telah dimuat kembali ke dalam sistem.',
      ipAddress: '127.0.0.1'
    };

    await get().syncCurrentStateToCloud();
    await auditLogsRepository.add(demoLog, userId);
    useToastStore.getState().addToast({ type: 'success', title: 'Data Demo Dimuat', message: 'Data contoh berhasil dimuat ke database.' });
  }
}));
