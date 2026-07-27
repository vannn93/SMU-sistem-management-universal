import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { Invoice, PayrollRecord, ReportCard, ExpenseTransaction } from '../types';

export function exportToExcel(data: any[], filename: string, sheetName: string = 'Sheet1') {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

export function exportDatabaseToMultiSheetExcel(allAppData: Record<string, any>) {
  const workbook = XLSX.utils.book_new();

  // 1. Users
  const users = (allAppData.users || []).map((u: any) => ({
    id: u.id || '',
    username: u.username || '',
    full_name: u.fullName || u.full_name || u.name || '',
    email: u.email || '',
    password_hash: u.password_hash || '********',
    role: u.role || 'staff',
    is_active: u.is_active !== undefined ? u.is_active : true,
    is_super_admin: u.is_super_admin || false,
    branch: u.branch || 'Kantor Pusat - Jakarta',
    allowed_tabs: typeof u.allowed_tabs === 'string' ? u.allowed_tabs : JSON.stringify(u.allowedTabs || []),
    notes: u.notes || '',
    created_at: u.created_at || new Date().toISOString(),
    created_by: u.created_by || 'system',
    updated_at: u.updated_at || new Date().toISOString(),
    updated_by: u.updated_by || 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(users), 'Users');

  // 2. Students
  const students = (allAppData.students || []).map((s: any) => ({
    id: s.id || '',
    nis: s.nis || s.studentIdNumber || '',
    full_name: s.full_name || s.fullName || '',
    birth_date: s.birth_date || '2008-01-01',
    gender: s.gender || 'L',
    parent_name: s.parent_name || s.parentName || '',
    parent_contact: s.parent_contact || s.parentPhone || '',
    email: s.email || s.parentEmail || '',
    address: s.address || 'Jakarta',
    program_id: s.program_id || s.programId || s.programName || '',
    enrollment_date: s.enrollment_date || s.enrollmentDate || '',
    status: s.status || 'AKTIF',
    notes: s.notes || '',
    created_at: s.created_at || new Date().toISOString(),
    created_by: s.created_by || 'system',
    updated_at: s.updated_at || new Date().toISOString(),
    updated_by: s.updated_by || 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(students), 'Students');

  // 3. Programs
  const programs = (allAppData.programs || []).map((p: any) => ({
    id: p.id || '',
    code: p.code || p.id || '',
    name: p.name || '',
    description: p.description || p.category || '',
    fee: p.fee || p.monthlyFee || 0,
    currency: 'IDR',
    notes: p.notes || '',
    created_at: p.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: p.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(programs), 'Programs');

  // 4. Invoices
  const invoices = (allAppData.invoices || []).map((i: any) => ({
    id: i.id || '',
    invoice_number: i.invoice_number || i.invoiceNumber || '',
    student_id: i.student_id || i.studentId || i.studentName || '',
    program_id: i.program_id || i.programName || '',
    issue_date: i.issue_date || i.issueDate || '',
    due_date: i.due_date || i.dueDate || '',
    amount: i.amount || i.netAmount || 0,
    currency: 'IDR',
    status: i.status || 'UNPAID',
    paid_amount: i.paid_amount || i.paidAmount || 0,
    notes: i.notes || '',
    created_at: i.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: i.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(invoices), 'Invoices');

  // 5. Payments
  const payments = (allAppData.payments || []).map((pay: any) => ({
    id: pay.id || '',
    payment_date: pay.payment_date || pay.date || '',
    invoice_id: pay.invoice_id || pay.invoiceId || '',
    student_id: pay.student_id || pay.studentId || '',
    amount: pay.amount || 0,
    method: pay.method || 'TRANSFER',
    reference: pay.reference || pay.referenceNumber || '',
    status: pay.status || 'SUCCESS',
    recorded_by: pay.recorded_by || pay.receivedBy || 'admin',
    notes: pay.notes || '',
    created_at: pay.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: pay.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(payments), 'Payments');

  // 6. Attendance
  const attendance = (allAppData.attendance || []).map((att: any) => ({
    id: att.id || '',
    student_id: att.student_id || att.studentId || '',
    session_date: att.session_date || att.date || '',
    tutor_id: att.tutor_id || att.tutorId || '',
    status: att.status || 'HADIR',
    notes: att.notes || '',
    created_at: att.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: att.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(attendance), 'Attendance');

  // 7. Tutors
  const tutors = (allAppData.tutors || []).map((tut: any) => ({
    id: tut.id || '',
    full_name: tut.full_name || tut.fullName || tut.name || '',
    email: tut.email || '',
    phone: tut.phone || '',
    hourly_rate: tut.hourly_rate || tut.hourlyRate || 85000,
    active: tut.active !== undefined ? tut.active : true,
    notes: tut.notes || '',
    created_at: tut.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: tut.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(tutors), 'Tutors');

  // 8. Inventory
  const inventory = (allAppData.inventory || []).map((inv: any) => ({
    id: inv.id || '',
    item_code: inv.item_code || inv.itemCode || '',
    name: inv.name || '',
    quantity: inv.quantity || inv.stockQty || 0,
    unit: inv.unit || 'Unit',
    location: inv.location || 'Gudang Utama',
    notes: inv.notes || '',
    created_at: inv.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: inv.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(inventory), 'Inventory');

  // 9. AuditLogs
  const auditLogs = (allAppData.auditLogs || []).map((log: any) => ({
    id: log.id || '',
    user_id: log.user_id || log.userId || 'system',
    action: log.action || '',
    object_type: log.object_type || log.module || 'SYSTEM',
    object_id: log.object_id || log.objectId || '',
    details: log.details || '',
    ip_address: log.ip_address || log.ipAddress || '127.0.0.1',
    created_at: log.created_at || log.timestamp || new Date().toISOString(),
    created_by: log.created_by || 'system',
    updated_at: log.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(auditLogs), 'AuditLogs');

  // 10. Expenses (Kas & Petty Cash)
  const expenses = (allAppData.expenses || allAppData.cashExpenses || []).map((ex: any) => ({
    id: ex.id || '',
    transaction_number: ex.transactionNumber || ex.transaction_number || '',
    date: ex.date || '',
    category: ex.category || 'operasional',
    description: ex.description || '',
    amount: ex.amount || 0,
    payment_source: ex.paymentSource || ex.payment_source || 'kas_utama',
    requested_by: ex.requestedBy || ex.requested_by || 'staff',
    approved_by: ex.approvedBy || ex.approved_by || 'manager',
    notes: ex.notes || '',
    created_at: ex.createdAt || ex.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: ex.updatedAt || ex.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(expenses), 'Expenses');

  // 11. Budgets (Anggaran RKAT & Approvals)
  const budgets = (allAppData.budgets || allAppData.budgetProposals || []).map((b: any) => ({
    id: b.id || '',
    proposal_number: b.proposalNumber || b.proposal_number || '',
    title: b.title || '',
    department: b.department || 'Operasional',
    rkat_code: b.rkatCode || 'RKAT-2026',
    total_amount: b.totalAmount || b.total_amount || 0,
    status: b.status || 'draft',
    proposed_by: b.proposedBy || b.proposed_by || '',
    manager_approval_date: b.managerApprovalDate || b.manager_approval_date || '',
    direktur_approval_date: b.direkturApprovalDate || b.direktur_approval_date || '',
    notes: b.direkturNotes || b.managerNotes || b.notes || '',
    created_at: b.dateProposed || b.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: b.updatedAt || b.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(budgets), 'Budgets');

  // 12. Payrolls (HRMS)
  const payrolls = (allAppData.payrolls || []).map((p: any) => ({
    id: p.id || '',
    employee_id: p.employeeId || p.employee_id || '',
    employee_name: p.employeeName || p.employee_name || '',
    position: p.position || '',
    period_month: p.periodMonth || p.period_month || '',
    base_salary: p.baseSalary || p.base_salary || 0,
    allowances: p.allowances || 0,
    bonus: p.bonus || 0,
    net_salary: p.netSalary || p.net_salary || 0,
    status: p.status || 'draft',
    disbursed_date: p.disbursedDate || p.disbursed_date || '',
    notes: p.notes || '',
    created_at: p.createdAt || p.created_at || new Date().toISOString(),
    created_by: 'system',
    updated_at: p.updatedAt || p.updated_at || new Date().toISOString(),
    updated_by: 'system',
    version: 1,
    deleted: false
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(payrolls), 'Payrolls');

  // 13. PettyCash
  const pettyCash = (allAppData.pettyCash || allAppData.petty_cash || []).map((pc: any) => ({
    id: pc.id || '',
    date: pc.date || '',
    type: pc.type || 'out',
    description: pc.description || '',
    amount: pc.amount || 0,
    balance_after: pc.balanceAfter !== undefined ? pc.balanceAfter : (pc.balance_after || 0),
    handled_by: pc.handledBy || pc.handled_by || 'Admin'
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(pettyCash), 'PettyCash');

  // 14. LogPengajar
  const logPengajar = (allAppData.logPengajar || allAppData.teachingLogs || []).map((lt: any) => ({
    id: lt.id || '',
    session_id: lt.sessionId || lt.session_id || '',
    class_name: lt.className || lt.class_name || '',
    tutor_id: lt.tutorId || lt.tutor_id || '',
    tutor_name: lt.tutorName || lt.tutor_name || '',
    date: lt.date || '',
    teaching_hours: lt.teachingHours || lt.teaching_hours || 0,
    status: lt.status || 'TERCATAT',
    students_present: lt.studentsPresent || lt.students_present || 0,
    topic_covered: lt.topicCovered || lt.topic_covered || ''
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(logPengajar), 'LogPengajar');

  // 15. HonorTutor
  const honorTutor = (allAppData.honorTutor || allAppData.tutorHonors || []).map((ht: any) => ({
    id: ht.id || '',
    tutor_id: ht.tutorId || ht.tutor_id || '',
    tutor_name: ht.tutorName || ht.tutor_name || '',
    period_month: ht.periodMonth || ht.period_month || '',
    classes_taught: ht.classesTaught || ht.classes_taught || 0,
    hours_taught: ht.hoursTaught || ht.hours_taught || 0,
    rate_per_hour: ht.ratePerHour || ht.rate_per_hour || 0,
    base_honor: ht.baseHonor || ht.base_honor || 0,
    transport_bonus: ht.transportBonus || ht.transport_bonus || 0,
    incentive_bonus: ht.incentiveBonus || ht.incentive_bonus || 0,
    total_honor: ht.totalHonor || ht.total_honor || 0,
    status: ht.status || 'DRAFT'
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(honorTutor), 'HonorTutor');

  // 16. WhatsAppLogs
  const whatsAppLogs = (allAppData.whatsAppLogs || allAppData.waLogs || []).map((w: any) => ({
    id: w.id || '',
    recipient_name: w.recipientName || w.recipient_name || '',
    phone: w.phone || '',
    type: w.type || 'REMINDER',
    invoice_number: w.invoiceNumber || w.invoice_number || '',
    message: w.message || '',
    sent_at: w.sentAt || w.sent_at || new Date().toLocaleString('id-ID'),
    status: w.status || 'DELIVERED'
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(whatsAppLogs), 'WhatsAppLogs');

  // 17. Employees
  const employees = (allAppData.employees || []).map((e: any) => ({
    id: e.id || '',
    employee_code: e.employeeCode || e.employee_code || '',
    full_name: e.fullName || e.full_name || '',
    role_type: e.roleType || e.role_type || 'staff',
    position: e.position || '',
    email: e.email || '',
    phone: e.phone || '',
    bank_account: e.bankAccount || e.bank_account || '',
    bank_name: e.bankName || e.bank_name || '',
    base_salary: e.baseSalary || e.base_salary || 0,
    allowances: e.allowances || 0,
    hourly_tutor_rate: e.hourlyTutorRate || e.hourly_tutor_rate || 0,
    status: e.status || 'active',
    join_date: e.joinDate || e.join_date || ''
  }));
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(employees), 'Employees');

  XLSX.writeFile(workbook, `SMU_System_Universal_Database_Import.xlsx`);
}

export function exportDatabaseTemplateToExcel() {
  const workbook = XLSX.utils.book_new();

  // 1. Users
  const sampleUsers = [
    { id: 'usr-001', username: 'super_admin', full_name: 'Super Administrator Utama', email: 'admin@smu-system.id', password_hash: 'admin123', role: 'super_admin', is_active: true, is_super_admin: true, branch: 'Kantor Pusat - Jakarta', allowed_tabs: '[]', notes: 'Master Root User', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false },
    { id: 'usr-002', username: 'direktur', full_name: 'Dr. Hendra Wijaya, M.Pd.', email: 'direktur@smu-system.id', password_hash: 'direktur123', role: 'direktur', is_active: true, is_super_admin: false, branch: 'Kantor Pusat - Jakarta', allowed_tabs: '[]', notes: 'Direktur Utama', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false },
    { id: 'usr-003', username: 'manager', full_name: 'Budi Santoso, S.E.', email: 'manager@smu-system.id', password_hash: 'manager123', role: 'manager', is_active: true, is_super_admin: false, branch: 'Kantor Pusat - Jakarta', allowed_tabs: '[]', notes: 'Manager Operasional', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false },
    { id: 'usr-004', username: 'admin_keuangan', full_name: 'Siti Aminah, A.Md.', email: 'keuangan@smu-system.id', password_hash: 'keuangan123', role: 'admin_keuangan', is_active: true, is_super_admin: false, branch: 'Kantor Pusat - Jakarta', allowed_tabs: '[]', notes: 'Staff Keuangan & FMS', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleUsers), 'Users');

  // 2. Students
  const sampleStudents = [
    { id: 'std-001', nis: '2026001', full_name: 'Ahmad Fauzi', birth_date: '2010-05-12', gender: 'L', parent_name: 'Bambang Fauzi', parent_contact: '081234567890', email: 'bambang@gmail.com', address: 'Jl. Merdeka No. 12, Jakarta', program_id: 'REG-SMP', enrollment_date: '2026-07-01', status: 'AKTIF', notes: 'Siswa Rajin', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false },
    { id: 'std-002', nis: '2026002', full_name: 'Siti Rahmawati', birth_date: '2012-08-20', gender: 'P', parent_name: 'Agus Rahmawati', parent_contact: '081987654321', email: 'agus@gmail.com', address: 'Jl. Melati No. 45, Jakarta', program_id: 'REG-SD', enrollment_date: '2026-07-02', status: 'AKTIF', notes: 'Beasiswa Prestasi', created_at: '2026-07-02T00:00:00Z', created_by: 'system', updated_at: '2026-07-02T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleStudents), 'Students');

  // 3. Programs
  const samplePrograms = [
    { id: 'prg-1', code: 'REG-SD', name: 'Bimbingan Belajar Regular SD', description: 'Pendampingan PR & Ulangan', fee: 450000, currency: 'IDR', notes: 'Kelas 1-6', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false },
    { id: 'prg-2', code: 'REG-SMP', name: 'Bimbingan Belajar Regular SMP', description: 'Pendalaman MIPA & Bahasa', fee: 550000, currency: 'IDR', notes: 'Kelas 7-9', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false },
    { id: 'prg-3', code: 'REG-SMA', name: 'Bimbingan Belajar Regular SMA', description: 'MIPA/SOSHUM UTBK SNBT', fee: 650000, currency: 'IDR', notes: 'Kelas 10-12', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(samplePrograms), 'Programs');

  // 4. Invoices
  const sampleInvoices = [
    { id: 'inv-001', invoice_number: 'INV/2026/08/101', student_id: 'std-001', program_id: 'REG-SMP', issue_date: '2026-08-01', due_date: '2026-08-10', amount: 550000, currency: 'IDR', status: 'UNPAID', paid_amount: 0, notes: 'SPP Bulan Agustus 2026', created_at: '2026-08-01T00:00:00Z', created_by: 'system', updated_at: '2026-08-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false },
    { id: 'inv-002', invoice_number: 'INV/2026/08/102', student_id: 'std-002', program_id: 'REG-SD', issue_date: '2026-08-01', due_date: '2026-08-10', amount: 450000, currency: 'IDR', status: 'PAID', paid_amount: 450000, notes: 'SPP Bulan Agustus 2026', created_at: '2026-08-01T00:00:00Z', created_by: 'system', updated_at: '2026-08-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleInvoices), 'Invoices');

  // 5. Payments
  const samplePayments = [
    { id: 'pay-001', payment_date: '2026-08-02', invoice_id: 'inv-002', student_id: 'std-002', amount: 450000, method: 'TRANSFER', reference: 'TRX-BCA-98721', status: 'SUCCESS', recorded_by: 'Siti Aminah', notes: 'Pelunasan SPP Agustus', created_at: '2026-08-02T00:00:00Z', created_by: 'system', updated_at: '2026-08-02T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(samplePayments), 'Payments');

  // 6. Attendance
  const sampleAttendance = [
    { id: 'att-001', class_name: 'Kelas 8 SMP Reguler', tutor_name: 'Dwi Lestari, S.Pd.', date: '2026-08-02', time_slot: '15:30 - 17:00', total_students: 12, present_students: 11, topic: 'Persamaan Kuadrat', status: 'SUBMITTED', notes: 'Lancar', created_at: '2026-08-02T00:00:00Z', created_by: 'system', updated_at: '2026-08-02T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleAttendance), 'Attendance');

  // 7. Tutors
  const sampleTutors = [
    { id: 'tut-001', name: 'Dwi Lestari, S.Pd.', phone: '085711223344', subject: 'Matematika SMP & SMA', hourly_rate: 65000, total_sessions: 14, total_honor: 910000, bank_account: 'BCA 1234567890', notes: 'Tutor Tetap', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleTutors), 'Tutors');

  // 8. Inventory
  const sampleInventory = [
    { id: 'invt-001', code: 'MDL-MTH-SD', name: 'Modul Matematika SD Kelas 5', category: 'Modul Belajar', stock: 45, unit_price: 35000, selling_price: 50000, location: 'Rak A-1', notes: 'Cetakan 2026', created_at: '2026-07-01T00:00:00Z', created_by: 'system', updated_at: '2026-07-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleInventory), 'Inventory');

  // 9. AuditLogs
  const sampleAuditLogs = [
    { id: 'aud-001', user_id: 'usr-001', action: 'Inisialisasi Database', object_type: 'SYSTEM', object_id: 'SYS-01', details: 'Database Template berhasil di-import ke Google Spreadsheet.', ip_address: '127.0.0.1', created_at: '2026-07-24T20:00:00Z', created_by: 'system', updated_at: '2026-07-24T20:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleAuditLogs), 'AuditLogs');

  // 10. Expenses
  const sampleExpenses = [
    { id: 'exp-001', transaction_number: 'EXP/2026/08/001', date: '2026-08-01', category: 'operasional', description: 'Tagihan Listrik & WiFi Kantor', amount: 850000, payment_source: 'kas_utama', requested_by: 'Siti Aminah', approved_by: 'Budi Santoso', notes: 'Lunas via Transfer', created_at: '2026-08-01T00:00:00Z', created_by: 'system', updated_at: '2026-08-01T00:00:00Z', updated_by: 'system', version: 1, deleted: false },
    { id: 'exp-002', transaction_number: 'EXP/2026/08/002', date: '2026-08-02', category: 'operasional', description: 'Pembelian Spidol & Kertas A4', amount: 125000, payment_source: 'petty_cash', requested_by: 'Staff Admin', approved_by: 'Siti Aminah', notes: 'Petty Cash', created_at: '2026-08-02T00:00:00Z', created_by: 'system', updated_at: '2026-08-02T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleExpenses), 'Expenses');

  // 11. Budgets
  const sampleBudgets = [
    { id: 'bg-001', proposal_number: 'PRP/2026/08/001', title: 'Pengadaan Projector & Layar LCD', department: 'Akademik', rkat_code: 'RKAT-2026-01', total_amount: 4500000, status: 'approved', proposed_by: 'Dwi Lestari', manager_approval_date: '2026-08-01', direktur_approval_date: '2026-08-02', notes: 'Disetujui Direktur', created_at: '2026-08-01T00:00:00Z', created_by: 'system', updated_at: '2026-08-02T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleBudgets), 'Budgets');

  // 12. Payrolls
  const samplePayrolls = [
    { id: 'pyr-001', employee_id: 'emp-001', employee_name: 'Dwi Lestari, S.Pd.', position: 'Tutor Senior', period_month: 'Juli 2026', base_salary: 3000000, allowances: 500000, bonus: 250000, net_salary: 3750000, status: 'disbursed', disbursed_date: '2026-07-28', notes: 'Gaji Juli', created_at: '2026-07-28T00:00:00Z', created_by: 'system', updated_at: '2026-07-28T00:00:00Z', updated_by: 'system', version: 1, deleted: false }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(samplePayrolls), 'Payrolls');

  // 13. PettyCash
  const samplePettyCash = [
    { id: 'pc-001', date: '2026-08-01', type: 'out', description: 'Beli ATK Kertas A4 & Spidol Board', amount: 75000, balance_after: 4250000, handled_by: 'Kasir Sekretariat' }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(samplePettyCash), 'PettyCash');

  // 14. LogPengajar
  const sampleLogPengajar = [
    { id: 'log-001', session_id: 'SES-101', class_name: 'Kelas 8 SMP Reguler', tutor_id: 'tut-001', tutor_name: 'Dwi Lestari, S.Pd.', date: '2026-08-02', teaching_hours: 1.5, status: 'TERCATAT', students_present: 12, topic_covered: 'Bab 2 Persamaan Kuadrat' }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleLogPengajar), 'LogPengajar');

  // 15. HonorTutor
  const sampleHonorTutor = [
    { id: 'hon-001', tutor_id: 'tut-001', tutor_name: 'Dwi Lestari, S.Pd.', period_month: 'Agustus 2026', classes_taught: 10, hours_taught: 15, rate_per_hour: 65000, base_honor: 975000, transport_bonus: 100000, incentive_bonus: 50000, total_honor: 1125000, status: 'APPROVED' }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleHonorTutor), 'HonorTutor');

  // 16. WhatsAppLogs
  const sampleWhatsAppLogs = [
    { id: 'wal-001', recipient_name: 'Bambang Fauzi (Ortu Ahmad)', phone: '081234567890', type: 'REMINDER_SPP', invoice_number: 'INV/2026/08/101', message: 'Yth. Bpk Bambang Fauzi, pengingat tagihan SPP Ahmad Fauzi...', sent_at: '2026-08-01 09:00:00', status: 'DELIVERED' }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleWhatsAppLogs), 'WhatsAppLogs');

  // 17. Employees
  const sampleEmployees = [
    { id: 'emp-001', employee_code: 'EMP-001', full_name: 'Dwi Lestari, S.Pd.', role_type: 'tutor', position: 'Tutor Senior MIPA', email: 'dwi@smu-system.id', phone: '085711223344', bank_account: '1234567890', bank_name: 'BCA', base_salary: 3000000, allowances: 500000, hourly_tutor_rate: 65000, status: 'active', join_date: '2024-01-15' }
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sampleEmployees), 'Employees');

  XLSX.writeFile(workbook, `SMU_System_Universal_Database_Template.xlsx`);
}

export function generateInvoicePDF(invoice: Invoice) {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('SMU — SYSTEM MANAGEMENT UNIVERSAL', 15, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Enterprise System Management', 15, 26);
  doc.text('INVOICE / TAGIHAN SPP', 145, 18);

  // Body Details
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`No. Tagihan: ${invoice.invoiceNumber}`, 15, 48);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Siswa: ${invoice.studentName}`, 15, 56);
  doc.text(`Program: ${invoice.programName}`, 15, 64);
  doc.text(`Periode: ${invoice.monthPeriod}`, 15, 72);

  doc.text(`Tgl Terbit: ${invoice.issueDate}`, 130, 48);
  doc.text(`Jatuh Tempo: ${invoice.dueDate}`, 130, 56);
  doc.text(`Status: ${invoice.status.toUpperCase()}`, 130, 64);

  // Table header
  doc.setFillColor(241, 245, 249); // slate-100
  doc.rect(15, 82, 180, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Deskripsi', 20, 88);
  doc.text('Jumlah (Rp)', 160, 88);

  // Table row
  doc.setFont('helvetica', 'normal');
  let y = 98;
  invoice.items.forEach(item => {
    doc.text(item.description, 20, y);
    doc.text(item.amount.toLocaleString('id-ID'), 160, y);
    y += 8;
  });

  // Line
  doc.setDrawColor(226, 232, 240);
  doc.line(15, y, 195, y);
  y += 8;

  // Summary
  doc.text('Subtotal Gross:', 110, y);
  doc.text(`Rp ${invoice.grossAmount.toLocaleString('id-ID')}`, 160, y);
  y += 7;

  if (invoice.discountAmount > 0) {
    doc.text(`Diskon (${invoice.scholarshipName || 'Beasiswa'}):`, 110, y);
    doc.text(`- Rp ${invoice.discountAmount.toLocaleString('id-ID')}`, 160, y);
    y += 7;
  }

  if (invoice.lateFeeAmount > 0) {
    doc.text('Denda Keterlambatan:', 110, y);
    doc.text(`+ Rp ${invoice.lateFeeAmount.toLocaleString('id-ID')}`, 160, y);
    y += 7;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Total Tagihan Net:', 110, y + 2);
  doc.text(`Rp ${invoice.netAmount.toLocaleString('id-ID')}`, 160, y + 2);

  y += 12;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Sudah Dibayar:', 110, y);
  doc.text(`Rp ${invoice.paidAmount.toLocaleString('id-ID')}`, 160, y);

  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Sisa Harus Dibayar:', 110, y);
  doc.text(`Rp ${invoice.remainingAmount.toLocaleString('id-ID')}`, 160, y);

  // Footer / Instructions
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('* Pembayaran dapat dilakukan melalui Transfer Bank BCA 8871239900 an SMU System', 15, 175);
  doc.text('* Tunjukkan kwitansi digital ini saat melakukan konfirmasi di sekretariat.', 15, 182);

  doc.save(`${invoice.invoiceNumber.replace(/\//g, '_')}.pdf`);
}

export function generatePayrollSlipPDF(payroll: PayrollRecord) {
  const doc = new jsPDF();

  // Top Banner
  doc.setFillColor(30, 58, 138); // blue-900 accent
  doc.rect(0, 0, 210, 32, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('SLIP GAJI & HONOR - SMU SYSTEM', 15, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Periode: ${payroll.periodMonth}`, 155, 18);

  // Employee details
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Nama Karyawan/Tutor: ${payroll.employeeName}`, 15, 45);
  doc.setFont('helvetica', 'normal');
  doc.text(`Jabatan / Posisi: ${payroll.position}`, 15, 52);

  // Breakdown Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(15, 62, 180, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Komponen Penghasilan', 20, 68);
  doc.text('Jumlah (Rp)', 150, 68);

  let y = 78;
  doc.setFont('helvetica', 'normal');

  doc.text('Gaji Pokok', 20, y);
  doc.text(`Rp ${payroll.baseSalary.toLocaleString('id-ID')}`, 150, y);
  y += 7;

  doc.text('Tunjangan Jabatan & Operasional', 20, y);
  doc.text(`Rp ${payroll.allowances.toLocaleString('id-ID')}`, 150, y);
  y += 7;

  if (payroll.tutorHonorAmount > 0) {
    doc.text('Honor Mengajar Tutor (Linked Attendance)', 20, y);
    doc.text(`Rp ${payroll.tutorHonorAmount.toLocaleString('id-ID')}`, 150, y);
    y += 7;
  }

  if (payroll.bonus > 0) {
    doc.text('Bonus Kinerja / Evaluasi', 20, y);
    doc.text(`Rp ${payroll.bonus.toLocaleString('id-ID')}`, 150, y);
    y += 7;
  }

  // Deductions Header
  doc.setFillColor(254, 242, 242); // soft red
  doc.rect(15, y + 4, 180, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Komponen Potongan', 20, y + 10);
  doc.text('Jumlah (Rp)', 150, y + 10);

  y += 18;
  doc.setFont('helvetica', 'normal');

  doc.text('Potongan BPJS Kesehatan', 20, y);
  doc.text(`- Rp ${payroll.bpjsKesehatan.toLocaleString('id-ID')}`, 150, y);
  y += 7;

  doc.text('Potongan BPJS Ketenagakerjaan', 20, y);
  doc.text(`- Rp ${payroll.bpjsKetenagakerjaan.toLocaleString('id-ID')}`, 150, y);
  y += 7;

  doc.text('Pajak PPh 21 Est.', 20, y);
  doc.text(`- Rp ${payroll.pph21Tax.toLocaleString('id-ID')}`, 150, y);
  y += 10;

  // Total
  doc.setFillColor(239, 246, 255); // soft blue
  doc.rect(15, y, 180, 12, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(30, 58, 138);
  doc.text('TAKE HOME PAY (THP) NETTO:', 20, y + 8);
  doc.text(`Rp ${payroll.netSalary.toLocaleString('id-ID')}`, 145, y + 8);

  doc.save(`Slip_Gaji_${payroll.employeeName.replace(/\s+/g, '_')}_${payroll.periodMonth.replace(/\s+/g, '_')}.pdf`);
}

export function generateReportCardPDF(report: ReportCard, studentName: string) {
  const doc = new jsPDF();

  if (report.isLockedDueToPayment) {
    alert('Akses Ditolak: Rapor siswa masih dikunci karena terdapat tunggakan SPP. Silahkan lunas atau ajukan waiver ke Direktur.');
    return;
  }

  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('RAPOR EVALUASI AKADEMIK SISWA', 15, 18);
  doc.setFontSize(10);
  doc.text('SMU — SYSTEM MANAGEMENT UNIVERSAL', 15, 25);

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text(`Nama Siswa: ${studentName}`, 15, 42);
  doc.text(`Program: ${report.programName}`, 15, 49);
  doc.text(`Semester / T.A: ${report.semester} - ${report.academicYear}`, 130, 42);
  doc.text(`Tanggal Terbit: ${report.issuedDate}`, 130, 49);

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(15, 58, 180, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Mata Pelajaran', 20, 64);
  doc.text('Tugas', 95, 64);
  doc.text('UTS', 115, 64);
  doc.text('UAS', 135, 64);
  doc.text('Grade', 165, 64);

  let y = 72;
  doc.setFont('helvetica', 'normal');
  report.grades.forEach(g => {
    doc.text(g.subject, 20, y);
    doc.text(g.assignmentScore.toString(), 95, y);
    doc.text(g.midScore.toString(), 115, y);
    doc.text(g.finalScore.toString(), 135, y);
    doc.text(g.finalGrade, 165, y);
    y += 8;
  });

  doc.setDrawColor(226, 232, 240);
  doc.line(15, y, 195, y);
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.text(`Rata-rata Nilai Keseluruhan: ${report.overallGPA.toFixed(2)}`, 15, y);

  doc.save(`Rapor_${studentName.replace(/\s+/g, '_')}.pdf`);
}
