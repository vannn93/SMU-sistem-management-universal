import React, { useState, useEffect } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { 
  UserProfile, 
  SystemUser,
  AppTab,
  Student, 
  ProgramMaster, 
  Invoice, 
  ExpenseTransaction, 
  PettyCashRecord, 
  BudgetProposal, 
  InventoryItem, 
  Employee, 
  TutorHonorRecord, 
  PayrollRecord 
} from './types';
import { ConfirmModal } from './components/common/ConfirmModal';
import { ToastContainer } from './components/common/ToastContainer';
import { useAppStore, ActiveTabType } from './stores/useAppStore';
import { AuthRouter } from './components/router/AuthRouter';

import { 
  INITIAL_GRADES, 
  INITIAL_WHATSAPP_TEMPLATES,
  ALL_TAB_IDS
} from './lib/mockData';

import { LandingPage } from './components/landing/LandingPage';
import { LoginPage } from './components/auth/LoginPage';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { AuditLogViewer } from './components/common/AuditLogViewer';
import { CloudDatabaseModal } from './components/common/CloudDatabaseModal';

import { DirekturDashboard } from './components/dashboard/DirekturDashboard';
import { ManagerDashboard } from './components/dashboard/ManagerDashboard';
import { AdminKeuanganDashboard } from './components/dashboard/AdminKeuanganDashboard';
import { AdminAkademikDashboard } from './components/dashboard/AdminAkademikDashboard';
import { TutorDashboard } from './components/dashboard/TutorDashboard';
import { OrangTuaDashboard } from './components/dashboard/OrangTuaDashboard';

import { AutoBillingEngine } from './components/fms/AutoBillingEngine';
import { CashExpenseManager } from './components/fms/CashExpenseManager';
import { BudgetApprovalManager } from './components/fms/BudgetApprovalManager';
import { FinancialReportsEnterprise } from './components/fms/FinancialReportsEnterprise';

import { StudentManager } from './components/ams/StudentManager';
import { ProgramPricingManager } from './components/ams/ProgramPricingManager';
import { AcademicGradesReports } from './components/ams/AcademicGradesReports';

import { EmployeePayrollManager } from './components/hrms/EmployeePayrollManager';
import { TutorHonorCalculator } from './components/hrms/TutorHonorCalculator';

import { InventoryAssetManager } from './components/inventory/InventoryAssetManager';
import { WhatsAppReminderManager } from './components/whatsapp/WhatsAppReminderManager';
import { SystemBackupAudit } from './components/system/SystemBackupAudit';
import { UserManager } from './components/system/UserManager';

export default function App() {
  const {
    currentUser,
    currentView,
    activeTab,
    userAllowedTabs,
    users,
    students,
    programs,
    invoices,
    expenses,
    pettyCash,
    budgets,
    employees,
    tutorHonors,
    payrolls,
    inventory,
    grades,
    whatsappTemplates,
    auditLogs,
    waLogs,
    attendanceLogs,
    isCloudLoaded,
    isSyncing,
    lastSyncedTime,
    setCurrentUser,
    setCurrentView,
    setActiveTab,
    setUserAllowedTabs,
    loginUser,
    logoutUser,
    initCloudData,
    addStudent,
    updateStudent,
    deleteStudent,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    addExpense,
    updateExpense,
    deleteExpense,
    addBudget,
    updateBudget,
    deleteBudget,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addPayroll,
    updatePayroll,
    deletePayroll,
    disbursePayroll,
    addTutorHonor,
    updateTutorHonor,
    deleteTutorHonor,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    addUser,
    updateUser,
    deleteUser,
    addProgram,
    updateProgram,
    deleteProgram,
    resetAuditLogs,
    factoryResetDatabase,
    loadDemoData,
    addAuditLog,
    syncCurrentStateToCloud,
    addAttendanceLog,
    updateAttendanceLog,
    deleteAttendanceLog
  } = useAppStore();

  const [selectedBranch, setSelectedBranch] = useState('Kantor Pusat - Jakarta');
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [showCloudDbModal, setShowCloudDbModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Global Action Confirmations
  const [confirmClearAudit, setConfirmClearAudit] = useState(false);
  const [confirmFactoryReset, setConfirmFactoryReset] = useState(false);
  const [confirmLoadDemo, setConfirmLoadDemo] = useState(false);

  // Initialize Firestore Sync and Listener on mount
  useEffect(() => {
    initCloudData();
  }, [initCloudData]);

  // View Handlers
  if (currentView === 'landing' || currentView === 'login') {
    return <AuthRouter />;
  }

  if (!currentUser) return null;

  // Custom Feature Handlers
  const handleApproveBudgetManager = (id: string) => {
    const target = budgets.find(b => b.id === id);
    if (target) {
      updateBudget({
        ...target,
        status: 'pending_direktur',
        managerApprovalDate: new Date().toISOString().substring(0, 10)
      });
    }
  };

  const handleApproveBudgetDirektur = (id: string) => {
    const target = budgets.find(b => b.id === id);
    if (target) {
      updateBudget({
        ...target,
        status: 'approved',
        direkturApprovalDate: new Date().toISOString().substring(0, 10)
      });
    }
  };

  const handleRejectBudget = (id: string, notes?: string) => {
    const target = budgets.find(b => b.id === id);
    if (target) {
      updateBudget({
        ...target,
        status: 'rejected',
        direkturNotes: notes || 'Ditolak pimpinan'
      });
    }
  };

  const handleTriggerAutoBilling = () => {
    const period = 'Agustus 2026';
    let count = 0;

    students.forEach(std => {
      if (std.status === 'active') {
        const prg = programs.find(p => p.id === std.programId);
        if (prg && prg.category === 'regular') {
          const invNum = `INV/2026/08/${Math.floor(100 + Math.random() * 900)}`;
          const net = prg.monthlyFee;

          addInvoice({
            id: `inv-${Date.now()}-${count}`,
            invoiceNumber: invNum,
            studentId: std.id,
            studentName: std.fullName,
            parentPhone: std.parentPhone,
            programName: prg.name,
            monthPeriod: period,
            issueDate: '2026-08-01',
            dueDate: '2026-08-10',
            grossAmount: prg.monthlyFee,
            discountAmount: 0,
            lateFeeAmount: 0,
            netAmount: net,
            paidAmount: 0,
            remainingAmount: net,
            status: 'unpaid',
            items: [{ id: `itm-${count}`, description: `SPP ${prg.name} - ${period}`, amount: prg.monthlyFee }],
            paymentsHistory: []
          });
          count++;
        }
      }
    });
  };

  const handlePayInvoice = (invoiceId: string, method: any, amountToPay?: number) => {
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return;

    const payVal = amountToPay || inv.remainingAmount;
    const newPaid = inv.paidAmount + payVal;
    const newRemaining = Math.max(0, inv.netAmount - newPaid);
    const newStatus = newRemaining === 0 ? 'paid' : 'partial';

    const payRec = {
      id: `pay-${Date.now()}`,
      invoiceId: inv.id,
      paymentNumber: `PAY/202607/${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      amount: payVal,
      method,
      referenceNumber: `${method.toUpperCase()}-SIM-9912`,
      receivedBy: currentUser ? currentUser.name : 'System'
    };

    updateInvoice({
      ...inv,
      paidAmount: newPaid,
      remainingAmount: newRemaining,
      status: newStatus,
      paymentsHistory: [payRec, ...inv.paymentsHistory]
    });
  };

  const handleToggleWaiver = (studentId: string) => {
    const std = students.find(s => s.id === studentId);
    if (std) {
      updateStudent({
        ...std,
        hasBypassWaiver: !std.hasBypassWaiver
      });
    }
  };

  const handleLogAttendance = (sessionData: any) => {
    addAuditLog('LOG_ATTENDANCE', 'AMS', `Tutor ${currentUser.name} menginput absensi mengajar.`);
  };

  const handleTopupPettyCash = (record: PettyCashRecord) => {
    addAuditLog('TOPUP_PETTY_CASH', 'FMS', `Topup kas kecil Rp ${record.amount.toLocaleString('id-ID')}`);
  };

  const handleRestockInventory = (id: string, qty: number) => {
    const item = inventory.find(i => i.id === id);
    if (item) {
      const newQty = item.stockQty + qty;
      updateInventoryItem({
        ...item,
        stockQty: newQty,
        totalValue: newQty * item.purchasePrice,
        lastRestockDate: new Date().toISOString().split('T')[0]
      });
    }
  };

  const handleReduceInventoryStock = (id: string, qty: number) => {
    const item = inventory.find(i => i.id === id);
    if (item) {
      const newQty = Math.max(0, item.stockQty - qty);
      updateInventoryItem({
        ...item,
        stockQty: newQty,
        totalValue: newQty * item.purchasePrice
      });
    }
  };

  const handleSendWhatsApp = (invNumber: string, phone: string, text: string) => {
    addAuditLog('SEND_WHATSAPP', 'SYSTEM', `Pesan WA terkirim ke ${phone} (${invNumber})`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <ToastContainer />

      {/* Header */}
      <Header
        currentUser={currentUser}
        selectedBranch={selectedBranch}
        onBranchChange={setSelectedBranch}
        onOpenAuditLog={() => {
          if (currentUser.role === 'super_admin' || currentUser.role === 'direktur' || currentUser.role === 'manager' || currentUser.isSuperAdmin) {
            setShowAuditModal(true);
          } else {
            alert('Akses Terbatas: Fitur Audit Trail hanya untuk Super Admin / Pimpinan.');
          }
        }}
        onOpenCloudDbModal={() => {
          if (currentUser.role === 'super_admin' || currentUser.role === 'direktur' || currentUser.role === 'manager' || currentUser.isSuperAdmin) {
            setShowCloudDbModal(true);
          } else {
            alert('Akses Terbatas: Fitur Status Database Cloud hanya untuk Super Admin / Pimpinan.');
          }
        }}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        onLogout={logoutUser}
      />

      {/* Main App Container */}
      <div className="flex flex-1 max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <Sidebar
          currentUser={currentUser}
          activeRole={currentUser.role}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          allowedModules={userAllowedTabs}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          onLogout={logoutUser}
        />

        {/* Main Workspace */}
        <main className="flex-1 p-3 sm:p-5 lg:p-6 overflow-x-hidden min-w-0">
          
          {/* Main Dashboards */}
          {activeTab === 'dashboard' && (
            <>
              {(currentUser.role === 'super_admin' || currentUser.role === 'direktur') && (
                <DirekturDashboard
                  invoices={invoices}
                  budgetProposals={budgets}
                  expenses={expenses}
                  onApproveBudget={handleApproveBudgetDirektur}
                  onRejectBudget={handleRejectBudget}
                  onNavigateToReports={() => setActiveTab('finance_reports')}
                />
              )}

              {currentUser.role === 'manager' && (
                <ManagerDashboard
                  students={students}
                  budgetProposals={budgets}
                  pettyCash={pettyCash}
                  tutorHonors={tutorHonors}
                  onApproveBudgetManager={handleApproveBudgetManager}
                  onNavigateToTab={setActiveTab}
                />
              )}

              {currentUser.role === 'admin_keuangan' && (
                <AdminKeuanganDashboard
                  invoices={invoices}
                  expenses={expenses}
                  students={students}
                  onTriggerAutoBilling={handleTriggerAutoBilling}
                  onNavigateToTab={setActiveTab}
                />
              )}

              {currentUser.role === 'admin_akademik' && (
                <AdminAkademikDashboard
                  students={students}
                  programs={programs}
                  onToggleWaiver={handleToggleWaiver}
                  onNavigateToTab={setActiveTab}
                />
              )}

              {currentUser.role === 'tutor' && (
                <TutorDashboard
                  tutorHonor={tutorHonors.find(th => th.tutorId === 'emp-004')}
                  onLogAttendance={handleLogAttendance}
                />
              )}

              {currentUser.role === 'orang_tua' && (() => {
                const linkedStudent = students.find(s => 
                  s.id === currentUser.linkedStudentId || 
                  (currentUser.linkedStudentName && s.fullName.toLowerCase() === currentUser.linkedStudentName.toLowerCase())
                ) || students[0];
                return (
                  <OrangTuaDashboard
                    invoices={invoices}
                    student={linkedStudent}
                    grades={grades || []}
                    onPayInvoice={handlePayInvoice}
                  />
                );
              })()}
            </>
          )}

          {/* Module Views */}
          {activeTab === 'finance_autobilling' && (
            <AutoBillingEngine
              invoices={invoices}
              students={students}
              onTriggerAutoBilling={handleTriggerAutoBilling}
              onPayInvoice={handlePayInvoice}
              onCreateInvoice={addInvoice}
              onUpdateInvoice={updateInvoice}
              onDeleteInvoice={deleteInvoice}
            />
          )}

          {activeTab === 'finance_cashexpense' && (
            <CashExpenseManager
              expenses={expenses}
              pettyCash={pettyCash}
              onAddExpense={addExpense}
              onUpdateExpense={updateExpense}
              onTopupPettyCash={handleTopupPettyCash}
              onDeleteExpense={deleteExpense}
            />
          )}

          {activeTab === 'finance_budget' && (
            <BudgetApprovalManager
              proposals={budgets}
              currentRole={currentUser.role}
              onApproveManager={handleApproveBudgetManager}
              onApproveDirektur={handleApproveBudgetDirektur}
              onReject={handleRejectBudget}
              onCreateProposal={addBudget}
              onDeleteProposal={deleteBudget}
            />
          )}

          {activeTab === 'finance_reports' && (
            <FinancialReportsEnterprise
              invoices={invoices}
              expenses={expenses}
            />
          )}

          {activeTab === 'academic_students' && (
            <StudentManager
              students={students}
              programs={programs}
              onAddStudent={addStudent}
              onUpdateStudent={updateStudent}
              onDeleteStudent={deleteStudent}
            />
          )}

          {activeTab === 'academic_programs' && (
            <ProgramPricingManager
              programs={programs}
              onCreateProgram={addProgram}
              onUpdateProgram={updateProgram}
              onDeleteProgram={deleteProgram}
            />
          )}

          {activeTab === 'academic_grades' && (
            <AcademicGradesReports
              students={students}
              grades={grades || []}
              invoices={invoices}
              onToggleWaiver={handleToggleWaiver}
            />
          )}

          {activeTab === 'hrms_payroll' && (
            <EmployeePayrollManager
              payrolls={payrolls}
              employees={employees}
              onCreateEmployee={addEmployee}
              onUpdateEmployee={updateEmployee}
              onDeleteEmployee={deleteEmployee}
              onCreatePayroll={addPayroll}
              onUpdatePayroll={updatePayroll}
              onDeletePayroll={deletePayroll}
              onDisbursePayroll={disbursePayroll}
            />
          )}

          {activeTab === 'hrms_tutorhonor' && (
            <TutorHonorCalculator
              tutorHonors={tutorHonors}
              employees={employees}
              onApproveHonor={(id) => {
                const h = tutorHonors.find(th => th.id === id);
                if (h) updateTutorHonor({ ...h, status: 'approved' });
              }}
              onCreateHonor={addTutorHonor}
              onUpdateHonor={updateTutorHonor}
              onDeleteHonor={deleteTutorHonor}
            />
          )}

          {activeTab === 'inventory_assets' && (
            <InventoryAssetManager
              inventory={inventory}
              onRestock={handleRestockInventory}
              onReduceStock={handleReduceInventoryStock}
              onCreateItem={addInventoryItem}
              onUpdateItem={updateInventoryItem}
              onDeleteItem={deleteInventoryItem}
            />
          )}

          {activeTab === 'whatsapp_reminders' && (
            <WhatsAppReminderManager
              logs={waLogs}
              templates={whatsappTemplates || []}
              invoices={invoices}
              onSendReminder={handleSendWhatsApp}
            />
          )}

          {activeTab === 'system_audit' && (
            (currentUser.role === 'super_admin' || currentUser.role === 'direktur' || currentUser.role === 'manager' || currentUser.isSuperAdmin) ? (
              <SystemBackupAudit 
                logs={auditLogs} 
                onResetAuditLogs={() => setConfirmClearAudit(true)}
                onFactoryResetDatabase={() => setConfirmFactoryReset(true)}
                onLoadDemoData={() => setConfirmLoadDemo(true)}
              />
            ) : (
              <div className="p-8 bg-white rounded-2xl border border-rose-200 text-center space-y-3 my-4">
                <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
                <h3 className="font-bold text-slate-900 text-base">Akses Ditolak</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Modul Audit Trail & Sistem Backup hanya dapat diakses oleh Super Admin, Direktur, atau Manager.
                </p>
              </div>
            )
          )}

          {(activeTab === 'user_management' || activeTab === 'system_users') && (
            (currentUser.role === 'super_admin' || currentUser.role === 'direktur' || currentUser.role === 'manager' || currentUser.isSuperAdmin) ? (
              <UserManager
                users={users}
                students={students}
                currentUserId={currentUser.id}
                onAddUser={addUser}
                onUpdateUser={updateUser}
                onDeleteUser={deleteUser}
              />
            ) : (
              <div className="p-8 bg-white rounded-2xl border border-rose-200 text-center space-y-3 my-4">
                <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
                <h3 className="font-bold text-slate-900 text-base">Akses Ditolak</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Manajemen Pengguna & Hak Akses hanya dapat diakses oleh Pimpinan atau Super Admin.
                </p>
              </div>
            )
          )}

        </main>
      </div>

      {/* Modals */}
      {showAuditModal && (
        <AuditLogViewer
          logs={auditLogs}
          onClose={() => setShowAuditModal(false)}
          onResetAuditLogs={() => setConfirmClearAudit(true)}
        />
      )}

      {showCloudDbModal && (
        <CloudDatabaseModal
          allAppData={{ 
            users, 
            students, 
            programs, 
            invoices, 
            expenses,
            pettyCash,
            budgets,
            employees,
            tutorHonors,
            payrolls,
            inventory, 
            auditLogs,
            whatsAppLogs: waLogs
          }}
          onClose={() => setShowCloudDbModal(false)}
        />
      )}

      {/* Global Confirm Modals */}
      <ConfirmModal
        isOpen={confirmClearAudit}
        title="Bersihkan Audit Trail"
        message="Apakah Anda yakin ingin menghapus seluruh rekam jejak Audit Trail? Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, Bersihkan Audit Trail"
        onCancel={() => setConfirmClearAudit(false)}
        onConfirm={() => {
          resetAuditLogs();
          setConfirmClearAudit(false);
        }}
      />

      <ConfirmModal
        isOpen={confirmFactoryReset}
        title="KOSONGKAN DATABASE TOTAL"
        message="PERINGATAN: Apakah Anda yakin ingin MENGHAPUS SEMUA DATA SISWA, TAGIHAN, KAS, ASET, DAN PEGAWAI? Seluruh database transaksi akan dikosongkan untuk input data baru secara bersih."
        confirmLabel="Ya, Kosongkan Database Sekarang"
        onCancel={() => setConfirmFactoryReset(false)}
        onConfirm={() => {
          factoryResetDatabase();
          setConfirmFactoryReset(false);
        }}
      />

      <ConfirmModal
        isOpen={confirmLoadDemo}
        title="Muat Data Sample Demo"
        message="Apakah Anda yakin ingin memuat kembali data sampel dummy untuk pengujian?"
        confirmLabel="Ya, Muat Data Demo"
        onCancel={() => setConfirmLoadDemo(false)}
        onConfirm={() => {
          loadDemoData();
          setConfirmLoadDemo(false);
        }}
      />

    </div>
  );
}
