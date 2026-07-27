import { doc, getDocFromServer, Unsubscribe } from 'firebase/firestore';
import { db, auth } from './firebaseInit';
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
  attendanceLogsRepository,
  gradesRepository,
  whatsappTemplatesRepository
} from '../repositories';
import { 
  INITIAL_USERS, INITIAL_PROGRAMS, INITIAL_STUDENTS, INITIAL_INVOICES, 
  INITIAL_EXPENSES, INITIAL_PETTY_CASH, INITIAL_BUDGETS, INITIAL_EMPLOYEES, 
  INITIAL_TUTOR_HONORS, INITIAL_PAYROLLS, INITIAL_INVENTORY, 
  INITIAL_AUDIT_LOGS, INITIAL_WHATSAPP_LOGS 
} from './mockData';

export { db, auth };

/**
 * Validate Connection to Firestore on startup
 */
export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, '_health', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('client is offline')) {
      console.warn('Firestore offline status check:', error.message);
    }
  }
}
testFirestoreConnection();

export interface SyncStatus {
  success: boolean;
  message: string;
  lastSyncedAt?: string;
}

export function setFirebaseLastSyncedTime(): string {
  const now = new Date().toLocaleString('id-ID');
  localStorage.setItem('USWAH_FIREBASE_LAST_SYNCED', now);
  return now;
}

export function getFirebaseLastSyncedTime(): string | null {
  return localStorage.getItem('USWAH_FIREBASE_LAST_SYNCED');
}

export interface AppDataPayload {
  users?: any[];
  students?: any[];
  programs?: any[];
  invoices?: any[];
  expenses?: any[];
  pettyCash?: any[];
  budgets?: any[];
  employees?: any[];
  tutorHonors?: any[];
  payrolls?: any[];
  inventory?: any[];
  auditLogs?: any[];
  whatsAppLogs?: any[];
  attendanceLogs?: any[];
  grades?: any[];
  whatsappTemplates?: any[];
}

/**
 * Realtime multi-collection subscriber.
 * Attaches independent onSnapshot listeners to every Firestore collection.
 */
export function subscribeToRealtimeCollections(
  callback: (data: AppDataPayload) => void
): () => void {
  const currentData: AppDataPayload = {};
  const unsubscribers: Unsubscribe[] = [];

  const attachListener = (
    repo: { subscribe: (cb: (items: any[]) => void) => Unsubscribe; seedBatch: (items: any[]) => Promise<void>; getAll: () => Promise<any[]> },
    key: keyof AppDataPayload,
    initialSeed: any[]
  ) => {
    // Check if collection is empty, and seed if needed
    repo.getAll().then((existing) => {
      if (!existing || existing.length === 0) {
        repo.seedBatch(initialSeed).catch(err => console.warn(`Initial seed error for ${key}:`, err));
      }
    }).catch(err => console.warn(`Check error for ${key}:`, err));

    const unsub = repo.subscribe((items) => {
      currentData[key] = items;
      setFirebaseLastSyncedTime();
      callback({ ...currentData });
    });
    unsubscribers.push(unsub);
  };

  attachListener(usersRepository, 'users', INITIAL_USERS);
  attachListener(studentsRepository, 'students', INITIAL_STUDENTS);
  attachListener(programsRepository, 'programs', INITIAL_PROGRAMS);
  attachListener(invoicesRepository, 'invoices', INITIAL_INVOICES);
  attachListener(expensesRepository, 'expenses', INITIAL_EXPENSES);
  attachListener(pettyCashRepository, 'pettyCash', INITIAL_PETTY_CASH);
  attachListener(budgetsRepository, 'budgets', INITIAL_BUDGETS);
  attachListener(employeesRepository, 'employees', INITIAL_EMPLOYEES);
  attachListener(tutorHonorsRepository, 'tutorHonors', INITIAL_TUTOR_HONORS);
  attachListener(payrollsRepository, 'payrolls', INITIAL_PAYROLLS);
  attachListener(inventoryRepository, 'inventory', INITIAL_INVENTORY);
  attachListener(auditLogsRepository, 'auditLogs', INITIAL_AUDIT_LOGS);
  attachListener(whatsAppLogsRepository, 'whatsAppLogs', INITIAL_WHATSAPP_LOGS);
  attachListener(attendanceLogsRepository, 'attendanceLogs', []);
  attachListener(gradesRepository, 'grades', []);
  attachListener(whatsappTemplatesRepository, 'whatsappTemplates', []);

  return () => {
    unsubscribers.forEach(unsub => unsub());
  };
}

/**
 * Sync / seed all collections to Firestore (document-level batch sync)
 */
export async function syncDataToFirebase(payload: AppDataPayload, userId = 'system'): Promise<SyncStatus> {
  try {
    if (payload.users) await usersRepository.seedBatch(payload.users, userId);
    if (payload.students) await studentsRepository.seedBatch(payload.students, userId);
    if (payload.programs) await programsRepository.seedBatch(payload.programs, userId);
    if (payload.invoices) await invoicesRepository.seedBatch(payload.invoices, userId);
    if (payload.expenses) await expensesRepository.seedBatch(payload.expenses, userId);
    if (payload.pettyCash) await pettyCashRepository.seedBatch(payload.pettyCash, userId);
    if (payload.budgets) await budgetsRepository.seedBatch(payload.budgets, userId);
    if (payload.employees) await employeesRepository.seedBatch(payload.employees, userId);
    if (payload.tutorHonors) await tutorHonorsRepository.seedBatch(payload.tutorHonors, userId);
    if (payload.payrolls) await payrollsRepository.seedBatch(payload.payrolls, userId);
    if (payload.inventory) await inventoryRepository.seedBatch(payload.inventory, userId);
    if (payload.auditLogs) await auditLogsRepository.seedBatch(payload.auditLogs, userId);
    if (payload.whatsAppLogs) await whatsAppLogsRepository.seedBatch(payload.whatsAppLogs, userId);
    if (payload.attendanceLogs) await attendanceLogsRepository.seedBatch(payload.attendanceLogs, userId);
    if (payload.grades) await gradesRepository.seedBatch(payload.grades, userId);
    if (payload.whatsappTemplates) await whatsappTemplatesRepository.seedBatch(payload.whatsappTemplates, userId);

    const lastSynced = setFirebaseLastSyncedTime();
    return {
      success: true,
      message: 'Seluruh koleksi Firestore berhasil tersinkronisasi per-dokumen secara terpusat!',
      lastSyncedAt: lastSynced
    };
  } catch (error: any) {
    console.error('Firebase document-level sync error:', error);
    const lastSynced = setFirebaseLastSyncedTime();
    return {
      success: false,
      message: `Gagal sinkronisasi Firebase: ${error?.message || 'Error koneksi'}`,
      lastSyncedAt: lastSynced
    };
  }
}
