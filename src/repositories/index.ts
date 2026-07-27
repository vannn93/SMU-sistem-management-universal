import { BaseRepository } from './baseRepository';
import { 
  Student, 
  Invoice, 
  ExpenseTransaction, 
  PettyCashRecord, 
  BudgetProposal, 
  Employee, 
  TutorHonorRecord, 
  PayrollRecord, 
  InventoryItem, 
  SystemUser, 
  ProgramMaster, 
  AuditLog, 
  WhatsAppLog,
  ClassAttendance,
  StudentGrade,
  WhatsAppTemplate
} from '../types';

export const studentsRepository = new BaseRepository<Student>('students');
export const invoicesRepository = new BaseRepository<Invoice>('invoices');
export const expensesRepository = new BaseRepository<ExpenseTransaction>('expenses');
export const pettyCashRepository = new BaseRepository<PettyCashRecord>('pettyCash');
export const budgetsRepository = new BaseRepository<BudgetProposal>('budgets');
export const employeesRepository = new BaseRepository<Employee>('employees');
export const tutorHonorsRepository = new BaseRepository<TutorHonorRecord>('tutorHonors');
export const payrollsRepository = new BaseRepository<PayrollRecord>('payrolls');
export const inventoryRepository = new BaseRepository<InventoryItem>('inventory');
export const usersRepository = new BaseRepository<SystemUser>('users');
export const programsRepository = new BaseRepository<ProgramMaster>('programs');
export const auditLogsRepository = new BaseRepository<AuditLog>('auditLogs');
export const whatsAppLogsRepository = new BaseRepository<WhatsAppLog>('whatsAppLogs');
export const attendanceLogsRepository = new BaseRepository<ClassAttendance>('attendanceLogs');

export { BaseRepository };

export const gradesRepository = new BaseRepository<StudentGrade>('grades');
export const whatsappTemplatesRepository = new BaseRepository<WhatsAppTemplate>('whatsappTemplates');