import { 
  Student, 
  ProgramMaster, 
  Invoice, 
  ExpenseTransaction, 
  PettyCashRecord, 
  BudgetProposal, 
  InventoryItem, 
  Employee, 
  TutorHonorRecord, 
  PayrollRecord, 
  ClassAttendance, 
  StudentGrade, 
  AuditLog,
  WhatsAppLog,
  WhatsAppTemplate,
  SystemUser,
  AppTab
} from '../types';

export const ALL_APP_TABS: { id: AppTab; label: string; group: string }[] = [
  { id: 'dashboard', label: 'Dashboard Utama', group: 'Umum' },
  { id: 'academic_students', label: 'Database Siswa & NIS', group: 'AMS • Akademik' },
  { id: 'academic_programs', label: 'Master Program & Tarif', group: 'AMS • Akademik' },
  { id: 'academic_grades', label: 'Rapor, Nilai & Lock Status', group: 'AMS • Akademik' },
  { id: 'finance_autobilling', label: 'Billing Otomatis & SPP', group: 'FMS • Keuangan' },
  { id: 'finance_cashexpense', label: 'Kas & Pengeluaran', group: 'FMS • Keuangan' },
  { id: 'finance_budget', label: 'Anggaran & Approval Workflow', group: 'FMS • Keuangan' },
  { id: 'finance_reports', label: 'Laporan Keuangan', group: 'FMS • Keuangan' },
  { id: 'hrms_payroll', label: 'Penggajian Pegawai & Slip', group: 'HRMS & Aset' },
  { id: 'hrms_tutorhonor', label: 'Honor Tutor & Presensi', group: 'HRMS & Aset' },
  { id: 'inventory_assets', label: 'Inventaris & Pricelist Modul', group: 'HRMS & Aset' },
  { id: 'whatsapp_reminders', label: 'Pengingat Otomatis WhatsApp', group: 'Integrasi & Sistem' },
  { id: 'system_audit', label: 'Audit Trail & Schema SQL', group: 'Integrasi & Sistem' },
  { id: 'system_users', label: 'Manajemen Pengguna & Hak Akses', group: 'Integrasi & Sistem' }
];

export const ALL_TAB_IDS: AppTab[] = ALL_APP_TABS.map(t => t.id);

export const INITIAL_USERS: SystemUser[] = [
  {
    id: 'usr-001',
    username: 'super_admin',
    password: 'admin123',
    fullName: 'Super Administrator Utama',
    email: 'admin@smu-system.id',
    role: 'super_admin',
    branch: 'Kantor Pusat - Jakarta',
    allowedTabs: ALL_TAB_IDS,
    isSuperAdmin: true,
    isActive: true,
    createdAt: new Date().toISOString().split('T')[0]
  },
  {
    id: 'usr-ortu-001',
    username: 'ortu_202601001',
    password: 'ortu123',
    fullName: 'Hendra Fauzi (Wali Ahmad Fauzi)',
    email: 'hendrafauzi@gmail.com',
    role: 'orang_tua',
    branch: 'Kantor Pusat - Jakarta',
    allowedTabs: ['dashboard', 'finance_autobilling', 'academic_grades'],
    isActive: true,
    linkedStudentId: 'std-001',
    linkedStudentName: 'Ahmad Fauzi',
    parentPhone: '081298765432',
    createdAt: new Date().toISOString().split('T')[0]
  },
  {
    id: 'usr-ortu-002',
    username: 'ortu_202601002',
    password: 'ortu123',
    fullName: 'Bambang Sudrajat (Wali Siti Nurhaliza)',
    email: 'bambangs@gmail.com',
    role: 'orang_tua',
    branch: 'Kantor Pusat - Jakarta',
    allowedTabs: ['dashboard', 'finance_autobilling', 'academic_grades'],
    isActive: true,
    linkedStudentId: 'std-002',
    linkedStudentName: 'Siti Nurhaliza',
    parentPhone: '081387654321',
    createdAt: new Date().toISOString().split('T')[0]
  }
];

export const INITIAL_PROGRAMS: ProgramMaster[] = [
  {
    id: 'prg-1',
    code: 'REG-SD',
    name: 'Bimbingan Belajar Regular SD (Kelas 1-6)',
    category: 'regular',
    level: 'SD',
    monthlyFee: 450000,
    packageFee: 0,
    privateHourlyFee: 0,
    description: 'Pendampingan PR, konsep matematika, sains, dan persiapan ujian sekolah.',
    isActive: true
  },
  {
    id: 'prg-2',
    code: 'REG-SMP',
    name: 'Bimbingan Belajar Regular SMP (Kelas 7-9)',
    category: 'regular',
    level: 'SMP',
    monthlyFee: 550000,
    packageFee: 0,
    privateHourlyFee: 0,
    description: 'Pendalaman materi MIPA & Bahasa persiapan Asesmen Nasional.',
    isActive: true
  },
  {
    id: 'prg-3',
    code: 'REG-SMA',
    name: 'Bimbingan Belajar Regular SMA (MIPA/SOSHUM)',
    category: 'regular',
    level: 'SMA',
    monthlyFee: 650000,
    packageFee: 0,
    privateHourlyFee: 0,
    description: 'Materi sekolah & persiapan intensif UTBK SNBT / Mandiri.',
    isActive: true
  }
];

// Initial student records for student database (AMS)
export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'std-001',
    studentIdNumber: '202601001',
    fullName: 'Ahmad Fauzi',
    level: 'SD',
    programId: 'prg-1',
    programName: 'Bimbingan Belajar Regular SD (Kelas 1-6)',
    branch: 'Kantor Pusat - Jakarta',
    parentName: 'Hendra Fauzi',
    parentPhone: '081298765432',
    parentEmail: 'hendrafauzi@gmail.com',
    status: 'active',
    enrollmentDate: '2026-01-10',
    hasBypassWaiver: false
  },
  {
    id: 'std-002',
    studentIdNumber: '202601002',
    fullName: 'Siti Nurhaliza',
    level: 'SMP',
    programId: 'prg-2',
    programName: 'Bimbingan Belajar Regular SMP (Kelas 7-9)',
    branch: 'Kantor Pusat - Jakarta',
    parentName: 'Bambang Sudrajat',
    parentPhone: '081387654321',
    parentEmail: 'bambangs@gmail.com',
    status: 'active',
    enrollmentDate: '2026-01-15',
    hasBypassWaiver: false
  },
  {
    id: 'std-003',
    studentIdNumber: '202601003',
    fullName: 'Rizky Pratama',
    level: 'SMA',
    programId: 'prg-3',
    programName: 'Bimbingan Belajar Regular SMA (MIPA/SOSHUM)',
    branch: 'Kantor Pusat - Jakarta',
    parentName: 'Rudi Pratama',
    parentPhone: '081476543210',
    parentEmail: 'rudipratama@gmail.com',
    status: 'active',
    enrollmentDate: '2026-02-01',
    hasBypassWaiver: false
  },
  {
    id: 'std-004',
    studentIdNumber: '202601004',
    fullName: 'Aisyah Putri',
    level: 'SD',
    programId: 'prg-1',
    programName: 'Bimbingan Belajar Regular SD (Kelas 1-6)',
    branch: 'Kantor Pusat - Jakarta',
    parentName: 'Dewi Rahmawati',
    parentPhone: '081565432109',
    parentEmail: 'dewirahma@gmail.com',
    status: 'active',
    enrollmentDate: '2026-02-10',
    hasBypassWaiver: false
  }
];
export const INITIAL_INVOICES: Invoice[] = [];
export const INITIAL_EXPENSES: ExpenseTransaction[] = [];
export const INITIAL_PETTY_CASH: PettyCashRecord[] = [];
export const INITIAL_BUDGETS: BudgetProposal[] = [];
export const INITIAL_INVENTORY: InventoryItem[] = [];
export const INITIAL_EMPLOYEES: Employee[] = [];
export const INITIAL_TUTOR_HONORS: TutorHonorRecord[] = [];
export const INITIAL_PAYROLLS: PayrollRecord[] = [];
export const INITIAL_ATTENDANCES: ClassAttendance[] = [];
export const INITIAL_GRADES: StudentGrade[] = [];
export const INITIAL_WHATSAPP_LOGS: WhatsAppLog[] = [];

export const INITIAL_WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: 'tmpl-1',
    type: 'h_minus_5',
    title: 'Pengingat H-5 Jatuh Tempo SPP',
    templateText: 'Assalamu\'alaikum Wr. Wb. Yth. Bapak/Ibu Wali dari {NAMA_SISWA}, menginformasikan bahwa tagihan SPP bulan {BULAN} sebesar {TOTAL_TAGIHAN} akan jatuh tempo pada {TANGGAL_JATUH_TEMPO}. Mohon melakukan pembayaran tepat waktu. Terima kasih.'
  },
  {
    id: 'tmpl-2',
    type: 'due_date',
    title: 'Pengingat Hari-H Jatuh Tempo',
    templateText: 'Yth. Orang Tua dari {NAMA_SISWA}, hari ini adalah batas akhir pembayaran tagihan {NOMOR_INVOICE} senilai {TOTAL_TAGIHAN}. Silakan lakukan pembayaran melalui Transfer Bank / QRIS. Terima kasih.'
  },
  {
    id: 'tmpl-3',
    type: 'overdue',
    title: 'Notifikasi Tunggakan & Lock Status',
    templateText: 'PERHATIAN: Tagihan SPP {NAMA_SISWA} periode {BULAN} telah melewati jatuh tempo. Harap segera melakukan penyelesaian tagihan senilai {SISA_TAGIHAN} untuk menghindari penguncian cetak Rapor Akademik.'
  },
  {
    id: 'tmpl-4',
    type: 'payment_receipt',
    title: 'Kwitansi Digital Pembayaran Sukses',
    templateText: 'Terima kasih! Pembayaran SPP {NAMA_SISWA} sebesar {JUMLAH_BAYAR} untuk tagihan {NOMOR_INVOICE} telah DITERIMA. Kwitansi resmi dapat diunduh di portal SMU System.'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-001',
    timestamp: new Date().toISOString(),
    userId: 'usr-001',
    userName: 'super_admin',
    role: 'super_admin',
    action: 'Inisialisasi Sistem',
    module: 'SYSTEM',
    details: 'Sistem SMU — System Management Universal diaktifkan. Akun super_admin dikonfigurasi.',
    ipAddress: '127.0.0.1'
  }
];
