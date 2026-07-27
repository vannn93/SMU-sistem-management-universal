import React, { useState } from 'react';
import { PayrollRecord, Employee, EmployeeRoleType } from '../../types';
import { generatePayrollSlipPDF } from '../../lib/exportUtils';
import { ConfirmModal } from '../common/ConfirmModal';
import { Users, Download, Plus, Edit2, Trash2, Search, Filter, ShieldCheck, DollarSign, FileText, CheckCircle2, UserPlus, CreditCard, Building2, Eye, X } from 'lucide-react';

interface EmployeePayrollManagerProps {
  payrolls: PayrollRecord[];
  employees: Employee[];
  onCreateEmployee?: (employee: Employee) => void;
  onUpdateEmployee?: (employee: Employee) => void;
  onDeleteEmployee?: (employeeId: string) => void;
  onCreatePayroll?: (payroll: PayrollRecord) => void;
  onUpdatePayroll?: (payroll: PayrollRecord) => void;
  onDeletePayroll?: (payrollId: string) => void;
  onDisbursePayroll?: (payrollId: string) => void;
}

export const EmployeePayrollManager: React.FC<EmployeePayrollManagerProps> = ({
  payrolls = [],
  employees = [],
  onCreateEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  onCreatePayroll,
  onUpdatePayroll,
  onDeletePayroll,
  onDisbursePayroll
}) => {
  const safePayrolls = Array.isArray(payrolls) ? payrolls : [];
  const safeEmployees = Array.isArray(employees) ? employees : [];

  // Active Tab: 'payroll' | 'employees'
  const [activeSubTab, setActiveSubTab] = useState<'payroll' | 'employees'>('payroll');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');

  // Delete Confirmation States
  const [deleteEmpTarget, setDeleteEmpTarget] = useState<Employee | null>(null);
  const [deletePayrollTarget, setDeletePayrollTarget] = useState<PayrollRecord | null>(null);
  const [disburseTarget, setDisburseTarget] = useState<PayrollRecord | null>(null);

  // Modal States
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [editingPayroll, setEditingPayroll] = useState<PayrollRecord | null>(null);

  const [showSlipModal, setShowSlipModal] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState<PayrollRecord | null>(null);

  // Employee Form State
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState<EmployeeRoleType>('staff');
  const [empPosition, setEmpPosition] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empBankName, setEmpBankName] = useState('BCA');
  const [empBankAccount, setEmpBankAccount] = useState('');
  const [empBaseSalary, setEmpBaseSalary] = useState<number>(3000000);
  const [empAllowances, setEmpAllowances] = useState<number>(500000);
  const [empHourlyRate, setEmpHourlyRate] = useState<number>(85000);
  const [empStatus, setEmpStatus] = useState<'active' | 'resigned'>('active');

  // Payroll Form State
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [payrollPeriod, setPayrollPeriod] = useState('Juli 2026');
  const [payrollBaseSalary, setPayrollBaseSalary] = useState<number>(0);
  const [payrollAllowances, setPayrollAllowances] = useState<number>(0);
  const [payrollTutorHonor, setPayrollTutorHonor] = useState<number>(0);
  const [payrollBonus, setPayrollBonus] = useState<number>(0);
  const [payrollBpjsKes, setPayrollBpjsKes] = useState<number>(0);
  const [payrollBpjsTk, setPayrollBpjsTk] = useState<number>(0);
  const [payrollPph21, setPayrollPph21] = useState<number>(0);

  // Calculate Net Salary Live
  const calculatedNet = (payrollBaseSalary + payrollAllowances + payrollTutorHonor + payrollBonus) - 
                        (payrollBpjsKes + payrollBpjsTk + payrollPph21);

  // --- Employee Actions ---
  const openCreateEmployee = () => {
    setEditingEmployee(null);
    setEmpCode(`EMP-${Date.now().toString().slice(-4)}`);
    setEmpName('');
    setEmpRole('staff');
    setEmpPosition('Staff Operasional');
    setEmpEmail('');
    setEmpPhone('081234567890');
    setEmpBankName('BCA');
    setEmpBankAccount('');
    setEmpBaseSalary(3000000);
    setEmpAllowances(500000);
    setEmpHourlyRate(85000);
    setEmpStatus('active');
    setShowEmployeeModal(true);
  };

  const openEditEmployee = (emp: Employee) => {
    setEditingEmployee(emp);
    setEmpCode(emp.employeeCode);
    setEmpName(emp.fullName);
    setEmpRole(emp.roleType);
    setEmpPosition(emp.position);
    setEmpEmail(emp.email || '');
    setEmpPhone(emp.phone || '');
    setEmpBankName(emp.bankName || 'BCA');
    setEmpBankAccount(emp.bankAccount || '');
    setEmpBaseSalary(emp.baseSalary || 0);
    setEmpAllowances(emp.allowances || 0);
    setEmpHourlyRate(emp.hourlyTutorRate || 0);
    setEmpStatus(emp.status || 'active');
    setShowEmployeeModal(true);
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) {
      alert('Nama karyawan wajib diisi.');
      return;
    }

    const empData: Employee = {
      id: editingEmployee ? editingEmployee.id : `emp-${Date.now()}`,
      employeeCode: empCode.trim().toUpperCase(),
      fullName: empName.trim(),
      roleType: empRole,
      position: empPosition.trim() || 'Karyawan',
      email: empEmail.trim() || `${empName.toLowerCase().replace(/\s+/g, '')}@smu-system.id`,
      phone: empPhone.trim() || '081234567890',
      bankName: empBankName,
      bankAccount: empBankAccount.trim() || '1234567890',
      baseSalary: Number(empBaseSalary) || 0,
      allowances: Number(empAllowances) || 0,
      hourlyTutorRate: Number(empHourlyRate) || 0,
      status: empStatus,
      joinDate: editingEmployee?.joinDate || new Date().toISOString().split('T')[0]
    };

    if (editingEmployee) {
      if (onUpdateEmployee) onUpdateEmployee(empData);
    } else {
      if (onCreateEmployee) onCreateEmployee(empData);
    }

    setShowEmployeeModal(false);
  };

  const handleDeleteEmp = (emp: Employee) => {
    setDeleteEmpTarget(emp);
  };

  // --- Payroll Actions ---
  const openCreatePayroll = () => {
    setEditingPayroll(null);
    const defaultEmp = safeEmployees[0];
    if (defaultEmp) {
      setSelectedEmpId(defaultEmp.id);
      setPayrollBaseSalary(defaultEmp.baseSalary || 0);
      setPayrollAllowances(defaultEmp.allowances || 0);
      setPayrollTutorHonor(defaultEmp.roleType === 'tutor' ? 850000 : 0);
    } else {
      setSelectedEmpId('');
      setPayrollBaseSalary(3000000);
      setPayrollAllowances(500000);
      setPayrollTutorHonor(0);
    }
    setPayrollPeriod('Juli 2026');
    setPayrollBonus(250000);
    setPayrollBpjsKes(50000);
    setPayrollBpjsTk(75000);
    setPayrollPph21(25000);
    setShowPayrollModal(true);
  };

  const openEditPayroll = (pyr: PayrollRecord) => {
    setEditingPayroll(pyr);
    setSelectedEmpId(pyr.employeeId);
    setPayrollPeriod(pyr.periodMonth);
    setPayrollBaseSalary(pyr.baseSalary);
    setPayrollAllowances(pyr.allowances);
    setPayrollTutorHonor(pyr.tutorHonorAmount || 0);
    setPayrollBonus(pyr.bonus || 0);
    setPayrollBpjsKes(pyr.bpjsKesehatan || 0);
    setPayrollBpjsTk(pyr.bpjsKetenagakerjaan || 0);
    setPayrollPph21(pyr.pph21Tax || 0);
    setShowPayrollModal(true);
  };

  const handleSelectEmployeeForPayroll = (empId: string) => {
    setSelectedEmpId(empId);
    const emp = safeEmployees.find(e => e.id === empId);
    if (emp) {
      setPayrollBaseSalary(emp.baseSalary || 0);
      setPayrollAllowances(emp.allowances || 0);
      setPayrollTutorHonor(emp.roleType === 'tutor' ? (emp.hourlyTutorRate * 10 || 850000) : 0);
    }
  };

  const handleSavePayroll = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = safeEmployees.find(e => e.id === selectedEmpId);
    const empName = emp ? emp.fullName : 'Karyawan';
    const position = emp ? emp.position : 'Karyawan';

    const pyrData: PayrollRecord = {
      id: editingPayroll ? editingPayroll.id : `pyr-${Date.now()}`,
      employeeId: selectedEmpId || `emp-${Date.now()}`,
      employeeName: empName,
      position,
      periodMonth: payrollPeriod,
      baseSalary: Number(payrollBaseSalary) || 0,
      allowances: Number(payrollAllowances) || 0,
      tutorHonorAmount: Number(payrollTutorHonor) || 0,
      bonus: Number(payrollBonus) || 0,
      bpjsKesehatan: Number(payrollBpjsKes) || 0,
      bpjsKetenagakerjaan: Number(payrollBpjsTk) || 0,
      pph21Tax: Number(payrollPph21) || 0,
      netSalary: Math.max(0, calculatedNet),
      status: editingPayroll ? editingPayroll.status : 'draft',
      disbursedDate: editingPayroll?.disbursedDate
    };

    if (editingPayroll) {
      if (onUpdatePayroll) onUpdatePayroll(pyrData);
    } else {
      if (onCreatePayroll) onCreatePayroll(pyrData);
    }

    setShowPayrollModal(false);
  };

  const handleDeletePayrollRecord = (pyr: PayrollRecord) => {
    setDeletePayrollTarget(pyr);
  };

  // Filtered lists
  const filteredEmployees = safeEmployees.filter(e => {
    const matchSearch = (e.fullName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (e.employeeCode || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (e.position || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = filterRole === 'all' || e.roleType === filterRole;
    return matchSearch && matchRole;
  });

  const filteredPayrolls = safePayrolls.filter(p => 
    (p.employeeName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.periodMonth || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.position || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            HRMS: Manajemen Karyawan, Tutor, & Penggajian (CRUD)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pengelolaan database SDM (Karyawan/Tutor), komponen gaji & honor, kalkulasi THP netto, dan cetak Slip Gaji resmi.
          </p>
        </div>

        {/* SubTab Navigation */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start md:self-auto text-xs font-bold">
          <button
            onClick={() => setActiveSubTab('payroll')}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'payroll'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Penggajian & Slip Gaji</span>
          </button>
          <button
            onClick={() => setActiveSubTab('employees')}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'employees'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Data Karyawan & Tutor ({safeEmployees.length})</span>
          </button>
        </div>
      </div>

      {/* SUBTAB 1: PENGGAJIAN & SLIP GAJI */}
      {activeSubTab === 'payroll' && (
        <div className="space-y-4">
          
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari karyawan atau periode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <button
              onClick={openCreatePayroll}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Proses Gaji Baru</span>
            </button>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Karyawan / Tutor</th>
                  <th className="py-2.5 px-3">Jabatan & Periode</th>
                  <th className="py-2.5 px-3">Gaji Pokok</th>
                  <th className="py-2.5 px-3">Tunjangan & Honor</th>
                  <th className="py-2.5 px-3">Bonus</th>
                  <th className="py-2.5 px-3">Potongan (BPJS/Pajak)</th>
                  <th className="py-2.5 px-3">THP Netto</th>
                  <th className="py-2.5 px-3">Status FMS</th>
                  <th className="py-2.5 px-3 text-right">Aksi & Slip PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayrolls.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700 text-sm">Belum Ada Rekam Penggajian</p>
                      <p className="text-xs text-slate-500 mt-1 mb-4">Silakan klik tombol di atas untuk memproses gaji pegawai/tutor.</p>
                      <button
                        onClick={openCreatePayroll}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Proses Gaji Baru</span>
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredPayrolls.map(pyr => {
                    const totalPotongan = (pyr.bpjsKesehatan || 0) + (pyr.bpjsKetenagakerjaan || 0) + (pyr.pph21Tax || 0);
                    return (
                      <tr key={pyr.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900">{pyr.employeeName}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-slate-700 font-medium">{pyr.position}</div>
                          <div className="text-[11px] text-blue-600 font-semibold">{pyr.periodMonth}</div>
                        </td>
                        <td className="py-3 px-3">Rp {(pyr.baseSalary || 0).toLocaleString('id-ID')}</td>
                        <td className="py-3 px-3">
                          <div className="text-slate-700">Tunj: Rp {(pyr.allowances || 0).toLocaleString('id-ID')}</div>
                          {pyr.tutorHonorAmount > 0 && (
                            <div className="text-[11px] font-bold text-blue-600">Honor: Rp {pyr.tutorHonorAmount.toLocaleString('id-ID')}</div>
                          )}
                        </td>
                        <td className="py-3 px-3 font-semibold text-emerald-600">
                          + Rp {(pyr.bonus || 0).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-3 text-rose-600 font-medium">
                          - Rp {totalPotongan.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-slate-900 text-sm">
                          Rp {(pyr.netSalary || 0).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-3">
                          {pyr.status === 'disbursed' ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1 w-max">
                              <CheckCircle2 className="w-3 h-3" /> PAID
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 w-max block">
                              DRAFT
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center gap-1 justify-end">
                            <button
                              onClick={() => {
                                setSelectedSlip(pyr);
                                setShowSlipModal(true);
                              }}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors cursor-pointer"
                              title="Lihat Slip Gaji"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => generatePayrollSlipPDF(pyr)}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                              title="Download PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>

                            {pyr.status !== 'disbursed' && onDisbursePayroll && (
                              <button
                                onClick={() => setDisburseTarget(pyr)}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg shadow-2xs transition-colors cursor-pointer"
                              >
                                Bayar
                              </button>
                            )}

                            <button
                              onClick={() => openEditPayroll(pyr)}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors cursor-pointer"
                              title="Edit Payroll"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {onDeletePayroll && (
                              <button
                                onClick={() => handleDeletePayrollRecord(pyr)}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                                title="Hapus Record Gaji"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* SUBTAB 2: DATA KARYAWAN & TUTOR (CRUD) */}
      {activeSubTab === 'employees' && (
        <div className="space-y-4">
          
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari nama, NIP, atau jabatan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="p-2 border border-slate-200 rounded-xl text-xs bg-slate-50 font-medium text-slate-700 focus:outline-none"
              >
                <option value="all">Semua Tipe Role</option>
                <option value="tutor">Pengajar / Tutor</option>
                <option value="staff">Staff Operasional</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>

              <button
                onClick={openCreateEmployee}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Karyawan Baru</span>
              </button>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">NIP / Kode</th>
                  <th className="py-2.5 px-3">Nama Karyawan / Tutor</th>
                  <th className="py-2.5 px-3">Role & Jabatan</th>
                  <th className="py-2.5 px-3">Kontak & Email</th>
                  <th className="py-2.5 px-3">Rekening Bank</th>
                  <th className="py-2.5 px-3">Gaji Pokok / Rate Honor</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700 text-sm">Tidak Ada Data Karyawan</p>
                      <p className="text-xs text-slate-500 mt-1 mb-4">Silakan daftarkan karyawan atau tutor baru.</p>
                      <button
                        onClick={openCreateEmployee}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors inline-flex items-center gap-1.5"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Tambah Karyawan Baru</span>
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map(emp => (
                    <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">{emp.employeeCode}</td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{emp.fullName}</div>
                        <div className="text-[10px] text-slate-400">Bergabung: {emp.joinDate || '-'}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 inline-block ${
                          emp.roleType === 'tutor' ? 'bg-purple-100 text-purple-800' :
                          emp.roleType === 'manager' ? 'bg-amber-100 text-amber-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {emp.roleType}
                        </span>
                        <div className="text-slate-700 font-medium">{emp.position}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-slate-800 font-semibold">{emp.phone}</div>
                        <div className="text-[11px] text-slate-400">{emp.email}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{emp.bankName}</div>
                        <div className="font-mono text-[11px] text-slate-500">{emp.bankAccount}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">Gaji: Rp {(emp.baseSalary || 0).toLocaleString('id-ID')}</div>
                        {emp.roleType === 'tutor' && (
                          <div className="text-[11px] text-blue-600 font-semibold">Rate: Rp {(emp.hourlyTutorRate || 0).toLocaleString('id-ID')} / Jam</div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          emp.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => openEditEmployee(emp)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                            title="Edit Karyawan"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {onDeleteEmployee && (
                            <button
                              onClick={() => handleDeleteEmp(emp)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Karyawan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* MODAL 1: TAMBAH / EDIT KARYAWAN */}
      {showEmployeeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-blue-400" />
                {editingEmployee ? 'Edit Data Karyawan / Tutor' : 'Pendaftaran Karyawan / Tutor Baru'}
              </h3>
              <button onClick={() => setShowEmployeeModal(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">NIP / Kode Karyawan *</label>
                  <input
                    type="text"
                    value={empCode}
                    onChange={(e) => setEmpCode(e.target.value)}
                    placeholder="Contoh: EMP-001"
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Peran SDM *</label>
                  <select
                    value={empRole}
                    onChange={(e) => setEmpRole(e.target.value as EmployeeRoleType)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="staff">Staff Operasional</option>
                    <option value="tutor">Pengajar / Tutor</option>
                    <option value="manager">Manager / Kepala Cabang</option>
                    <option value="admin">Admin / Keuangan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Lengkap *</label>
                  <input
                    type="text"
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    placeholder="Siti Rahmawati, S.Pd."
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jabatan / Posisi *</label>
                  <input
                    type="text"
                    value={empPosition}
                    onChange={(e) => setEmpPosition(e.target.value)}
                    placeholder="Tutor Matematika Senior"
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">No. WhatsApp / HP *</label>
                  <input
                    type="text"
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    placeholder="081234567890"
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Alamat Email</label>
                  <input
                    type="email"
                    value={empEmail}
                    onChange={(e) => setEmpEmail(e.target.value)}
                    placeholder="email@smu-system.id"
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Bank Transfer *</label>
                  <select
                    value={empBankName}
                    onChange={(e) => setEmpBankName(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="BCA">Bank BCA</option>
                    <option value="Bank Mandiri">Bank Mandiri</option>
                    <option value="BRI">Bank BRI</option>
                    <option value="BNI">Bank BNI</option>
                    <option value="BSI">Bank BSI (Syariah)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nomor Rekening Bank *</label>
                  <input
                    type="text"
                    value={empBankAccount}
                    onChange={(e) => setEmpBankAccount(e.target.value)}
                    placeholder="7781293810"
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gaji Pokok (Rp)</label>
                  <input
                    type="number"
                    value={empBaseSalary}
                    onChange={(e) => setEmpBaseSalary(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tunjangan Operasional (Rp)</label>
                  <input
                    type="number"
                    value={empAllowances}
                    onChange={(e) => setEmpAllowances(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {empRole === 'tutor' && (
                <div className="bg-purple-50 p-3 rounded-xl border border-purple-200">
                  <label className="block font-bold text-purple-900 mb-1">Tarif Honor Tutor per Jam / Pertemuan (Rp)</label>
                  <input
                    type="number"
                    value={empHourlyRate}
                    onChange={(e) => setEmpHourlyRate(Number(e.target.value))}
                    className="w-full p-2 border border-purple-300 rounded-lg text-xs font-bold text-purple-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowEmployeeModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {editingEmployee ? 'Simpan Perubahan' : 'Daftarkan Karyawan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PROSES / EDIT PENGGAJIAN */}
      {showPayrollModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                {editingPayroll ? 'Edit Rincian Penggajian' : 'Proses Penggajian Pegawai / Tutor'}
              </h3>
              <button onClick={() => setShowPayrollModal(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePayroll} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pilih Karyawan / Tutor *</label>
                  <select
                    value={selectedEmpId}
                    onChange={(e) => handleSelectEmployeeForPayroll(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  >
                    {safeEmployees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.fullName} ({emp.position})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Periode Gaji *</label>
                  <input
                    type="text"
                    value={payrollPeriod}
                    onChange={(e) => setPayrollPeriod(e.target.value)}
                    placeholder="Juli 2026"
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Income Components */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="font-bold text-slate-800 text-xs border-b border-slate-200 pb-1.5 flex items-center justify-between">
                  <span>1. Komponen Penghasilan</span>
                  <span className="text-[10px] text-slate-500">Gross Income</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Gaji Pokok (Rp)</label>
                    <input
                      type="number"
                      value={payrollBaseSalary}
                      onChange={(e) => setPayrollBaseSalary(Number(e.target.value))}
                      className="w-full p-2 border border-slate-300 rounded-lg font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Tunjangan Operasional (Rp)</label>
                    <input
                      type="number"
                      value={payrollAllowances}
                      onChange={(e) => setPayrollAllowances(Number(e.target.value))}
                      className="w-full p-2 border border-slate-300 rounded-lg font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-blue-700 mb-1">Honor Mengajar Tutor (Rp)</label>
                    <input
                      type="number"
                      value={payrollTutorHonor}
                      onChange={(e) => setPayrollTutorHonor(Number(e.target.value))}
                      className="w-full p-2 border border-blue-200 rounded-lg font-bold text-blue-700 bg-blue-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-emerald-700 mb-1">Bonus Kinerja / Evaluasi (Rp)</label>
                    <input
                      type="number"
                      value={payrollBonus}
                      onChange={(e) => setPayrollBonus(Number(e.target.value))}
                      className="w-full p-2 border border-emerald-200 rounded-lg font-bold text-emerald-700 bg-emerald-50/50"
                    />
                  </div>
                </div>
              </div>

              {/* Deductions Components */}
              <div className="bg-rose-50/50 p-3.5 rounded-xl border border-rose-200 space-y-3">
                <div className="font-bold text-rose-900 text-xs border-b border-rose-200 pb-1.5 flex items-center justify-between">
                  <span>2. Komponen Potongan (BPJS & Pajak)</span>
                  <span className="text-[10px] text-rose-600">Deductions</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-600 mb-1">BPJS Kes (Rp)</label>
                    <input
                      type="number"
                      value={payrollBpjsKes}
                      onChange={(e) => setPayrollBpjsKes(Number(e.target.value))}
                      className="w-full p-2 border border-rose-200 rounded-lg font-semibold text-rose-700 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-600 mb-1">BPJS TK (Rp)</label>
                    <input
                      type="number"
                      value={payrollBpjsTk}
                      onChange={(e) => setPayrollBpjsTk(Number(e.target.value))}
                      className="w-full p-2 border border-rose-200 rounded-lg font-semibold text-rose-700 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-600 mb-1">PPh 21 Est (Rp)</label>
                    <input
                      type="number"
                      value={payrollPph21}
                      onChange={(e) => setPayrollPph21(Number(e.target.value))}
                      className="w-full p-2 border border-rose-200 rounded-lg font-semibold text-rose-700 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Total THP Live Calculation */}
              <div className="bg-slate-900 text-white p-3.5 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Take Home Pay (THP Netto)</div>
                  <div className="text-xs text-slate-300">Penghasilan Bersih Diterima</div>
                </div>
                <div className="text-lg font-black text-emerald-400">
                  Rp {Math.max(0, calculatedNet).toLocaleString('id-ID')}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowPayrollModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {editingPayroll ? 'Simpan Perubahan' : 'Simpan Record Gaji'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: PREVIEW SLIP GAJI INTERAKTIF */}
      {showSlipModal && selectedSlip && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-blue-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-300" />
                <div>
                  <h3 className="font-bold text-sm">SLIP GAJI RESMI - SMU — SYSTEM MANAGEMENT UNIVERSAL</h3>
                  <p className="text-[10px] text-blue-200">Periode Penggajian: {selectedSlip.periodMonth}</p>
                </div>
              </div>
              <button onClick={() => setShowSlipModal(false)} className="text-slate-300 hover:text-white font-bold cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs text-slate-700">
              {/* Employee Info Header */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-bold block">Penerima Gaji</span>
                  <span className="font-extrabold text-slate-900 text-sm">{selectedSlip.employeeName}</span>
                  <span className="text-slate-500 block text-[11px]">{selectedSlip.position}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase text-slate-400 font-bold block">Status Pembayaran</span>
                  <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold mt-1 ${
                    selectedSlip.status === 'disbursed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {selectedSlip.status === 'disbursed' ? 'SUDAH DITRANSFER (PAID)' : 'DRAFT (BELUM DIBAYAR)'}
                  </span>
                  {selectedSlip.disbursedDate && (
                    <span className="text-[10px] text-slate-400 block mt-0.5">Tgl Transfer: {selectedSlip.disbursedDate}</span>
                  )}
                </div>
              </div>

              {/* Income Breakdown */}
              <div className="space-y-2">
                <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 text-xs">
                  A. KOMPONEN PENGHASILAN (Penerimaan)
                </div>
                <div className="space-y-1.5 pl-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Gaji Pokok</span>
                    <span className="font-semibold text-slate-900">Rp {(selectedSlip.baseSalary || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tunjangan Jabatan & Operasional</span>
                    <span className="font-semibold text-slate-900">Rp {(selectedSlip.allowances || 0).toLocaleString('id-ID')}</span>
                  </div>
                  {selectedSlip.tutorHonorAmount > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Honor Mengajar Tutor (Rekap Presensi)</span>
                      <span className="font-semibold text-blue-700">Rp {selectedSlip.tutorHonorAmount.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  {selectedSlip.bonus > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Bonus Kinerja / Insentif Evaluasi</span>
                      <span className="font-semibold text-emerald-700">Rp {selectedSlip.bonus.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Deductions Breakdown */}
              <div className="space-y-2">
                <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 text-xs">
                  B. KOMPONEN POTONGAN
                </div>
                <div className="space-y-1.5 pl-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Potongan BPJS Kesehatan</span>
                    <span className="font-semibold text-rose-600">- Rp {(selectedSlip.bpjsKesehatan || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Potongan BPJS Ketenagakerjaan</span>
                    <span className="font-semibold text-rose-600">- Rp {(selectedSlip.bpjsKetenagakerjaan || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Pajak Penghasilan PPh 21 Est.</span>
                    <span className="font-semibold text-rose-600">- Rp {(selectedSlip.pph21Tax || 0).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>

              {/* Net Take Home Pay Summary */}
              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-800 uppercase font-bold block">TOTAL PENERIMAAN BERSIH (THP)</span>
                  <span className="text-xs text-emerald-700">Transfer via Bank/Kas FMS</span>
                </div>
                <div className="text-xl font-black text-emerald-900">
                  Rp {(selectedSlip.netSalary || 0).toLocaleString('id-ID')}
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => setShowSlipModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50"
                >
                  Tutup
                </button>
                <button
                  onClick={() => generatePayrollSlipPDF(selectedSlip)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Slip PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Employee Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteEmpTarget)}
        title="Hapus Data SDM / Karyawan"
        message={`Apakah Anda yakin ingin menghapus data SDM / Karyawan "${deleteEmpTarget?.fullName}" (${deleteEmpTarget?.employeeCode})?`}
        confirmLabel="Ya, Hapus SDM"
        onCancel={() => setDeleteEmpTarget(null)}
        onConfirm={() => {
          if (deleteEmpTarget && onDeleteEmployee) {
            onDeleteEmployee(deleteEmpTarget.id);
          }
          setDeleteEmpTarget(null);
        }}
      />

      {/* Confirm Delete Payroll Modal */}
      <ConfirmModal
        isOpen={Boolean(deletePayrollTarget)}
        title="Hapus Rekam Penggajian"
        message={`Apakah Anda yakin ingin menghapus record penggajian periode ${deletePayrollTarget?.periodMonth} untuk ${deletePayrollTarget?.employeeName}?`}
        confirmLabel="Ya, Hapus Penggajian"
        onCancel={() => setDeletePayrollTarget(null)}
        onConfirm={() => {
          if (deletePayrollTarget && onDeletePayroll) {
            onDeletePayroll(deletePayrollTarget.id);
          }
          setDeletePayrollTarget(null);
        }}
      />

      {/* Confirm Disburse Payroll Modal */}
      <ConfirmModal
        isOpen={Boolean(disburseTarget)}
        title="Konfirmasi Pembayaran Gaji / Disburse"
        message={`Apakah Anda yakin ingin menandai gaji ${disburseTarget?.employeeName} periode ${disburseTarget?.periodMonth} sebesar Rp ${(disburseTarget?.netSalary || 0).toLocaleString('id-ID')} sebagai SUDAH DIBAYARKAN?`}
        confirmLabel="Ya, Tandai Sudah Dibayar"
        onCancel={() => setDisburseTarget(null)}
        onConfirm={() => {
          if (disburseTarget && onDisbursePayroll) {
            onDisbursePayroll(disburseTarget.id);
          }
          setDisburseTarget(null);
        }}
      />

    </div>
  );
};
