import React from 'react';
import { UserRole, UserAccount, UserProfile } from '../../types';
import { 
  LayoutDashboard, 
  BookOpenCheck, 
  GraduationCap, 
  Receipt, 
  Wallet, 
  FileSpreadsheet, 
  Users, 
  Calculator, 
  PackageCheck, 
  MessageSquare, 
  Database,
  FileCheck2,
  TrendingUp,
  Landmark,
  ShieldAlert,
  UserCog,
  X,
  LogOut,
  ShieldCheck
} from 'lucide-react';

export type ActiveTab = 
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
  | 'user_management';

interface SidebarProps {
  currentUser: UserProfile;
  activeRole: UserRole;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  allowedModules?: string[];
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  activeRole,
  activeTab,
  onSelectTab,
  allowedModules,
  isMobileOpen = false,
  onCloseMobile,
  onLogout
}) => {
  const isSuperAdmin = activeRole === 'super_admin';
  
  // Helper to check if a tab is allowed for current user
  const canAccess = (tabId: string): boolean => {
    if (isSuperAdmin) return true;
    if (tabId === 'user_management' || tabId === 'system_audit') {
      return activeRole === 'direktur' || activeRole === 'manager';
    }
    if (allowedModules && allowedModules.length > 0) {
      return allowedModules.includes(tabId);
    }
    // Fallback role rules
    if (tabId === 'dashboard') return true;
    if (activeRole === 'direktur' || activeRole === 'manager') return true;
    if (activeRole === 'admin_keuangan') return tabId.startsWith('finance_');
    if (activeRole === 'admin_akademik') return tabId.startsWith('academic_');
    if (activeRole === 'tutor') return tabId === 'hrms_tutorhonor' || tabId === 'academic_grades';
    if (activeRole === 'orang_tua') return tabId === 'finance_autobilling' || tabId === 'academic_grades';
    return false;
  };

  const navItemClass = (tab: ActiveTab) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all w-full text-left ${
      activeTab === tab
        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
    }`;

  const handleTabClick = (tab: ActiveTab) => {
    onSelectTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full space-y-6">
      <div className="space-y-5 overflow-y-auto pr-1">
        
        {/* Mobile Header with Close Button */}
        <div className="flex lg:hidden items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
              S
            </div>
            <span className="font-bold text-slate-900 text-sm">Menu SMU</span>
          </div>
          <button 
            onClick={onCloseMobile}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dashboard Link */}
        {canAccess('dashboard') && (
          <div>
            <button
              onClick={() => handleTabClick('dashboard')}
              className={navItemClass('dashboard')}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard ({activeRole.toUpperCase().replace('_', ' ')})</span>
            </button>
          </div>
        )}

        {/* AMS (Academic Management System) */}
        {(canAccess('academic_students') || canAccess('academic_programs') || canAccess('academic_grades')) && (
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              AMS • Akademik
            </p>
            {canAccess('academic_students') && (
              <button
                onClick={() => handleTabClick('academic_students')}
                className={navItemClass('academic_students')}
              >
                <BookOpenCheck className="w-4 h-4" />
                <span>Database Siswa & NIS</span>
              </button>
            )}
            {canAccess('academic_programs') && (
              <button
                onClick={() => handleTabClick('academic_programs')}
                className={navItemClass('academic_programs')}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Master Program & Tarif</span>
              </button>
            )}
            {canAccess('academic_grades') && (
              <button
                onClick={() => handleTabClick('academic_grades')}
                className={navItemClass('academic_grades')}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Rapor & Lock Status</span>
              </button>
            )}
          </div>
        )}

        {/* FMS (Financial Management System) */}
        {(canAccess('finance_autobilling') || canAccess('finance_cashexpense') || canAccess('finance_budget') || canAccess('finance_reports')) && (
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              FMS • Keuangan
            </p>
            {canAccess('finance_autobilling') && (
              <button
                onClick={() => handleTabClick('finance_autobilling')}
                className={navItemClass('finance_autobilling')}
              >
                <Receipt className="w-4 h-4" />
                <span>Billing Otomatis & SPP</span>
              </button>
            )}
            {canAccess('finance_cashexpense') && (
              <button
                onClick={() => handleTabClick('finance_cashexpense')}
                className={navItemClass('finance_cashexpense')}
              >
                <Wallet className="w-4 h-4" />
                <span>Kas & Petty Cash</span>
              </button>
            )}
            {canAccess('finance_budget') && (
              <button
                onClick={() => handleTabClick('finance_budget')}
                className={navItemClass('finance_budget')}
              >
                <Landmark className="w-4 h-4" />
                <span>Anggaran & Approval</span>
              </button>
            )}
            {canAccess('finance_reports') && (
              <button
                onClick={() => handleTabClick('finance_reports')}
                className={navItemClass('finance_reports')}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Laporan Keuangan</span>
              </button>
            )}
          </div>
        )}

        {/* HRMS & Inventory */}
        {(canAccess('hrms_payroll') || canAccess('hrms_tutorhonor') || canAccess('inventory_assets')) && (
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              HRMS & Aset
            </p>
            {canAccess('hrms_payroll') && (
              <button
                onClick={() => handleTabClick('hrms_payroll')}
                className={navItemClass('hrms_payroll')}
              >
                <Users className="w-4 h-4" />
                <span>Penggajian & Slip Gaji</span>
              </button>
            )}
            {canAccess('hrms_tutorhonor') && (
              <button
                onClick={() => handleTabClick('hrms_tutorhonor')}
                className={navItemClass('hrms_tutorhonor')}
              >
                <Calculator className="w-4 h-4" />
                <span>Honor Tutor & Presensi</span>
              </button>
            )}
            {canAccess('inventory_assets') && (
              <button
                onClick={() => handleTabClick('inventory_assets')}
                className={navItemClass('inventory_assets')}
              >
                <PackageCheck className="w-4 h-4" />
                <span>Inventaris & Modul</span>
              </button>
            )}
          </div>
        )}

        {/* System & Integrations */}
        {(canAccess('whatsapp_reminders') || canAccess('system_audit') || canAccess('user_management')) && (
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Sistem & Pengguna
            </p>
            {canAccess('whatsapp_reminders') && (
              <button
                onClick={() => handleTabClick('whatsapp_reminders')}
                className={navItemClass('whatsapp_reminders')}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Pengingat WhatsApp</span>
              </button>
            )}
            {canAccess('system_audit') && (
              <button
                onClick={() => handleTabClick('system_audit')}
                className={navItemClass('system_audit')}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Audit Trail & SQL</span>
              </button>
            )}
            {canAccess('user_management') && (
              <button
                onClick={() => handleTabClick('user_management')}
                className={navItemClass('user_management')}
              >
                <UserCog className="w-4 h-4 text-amber-500" />
                <span className="font-semibold text-amber-900">Manajemen User & Akses</span>
              </button>
            )}
          </div>
        )}

      </div>

      {/* Footer Info & Logout */}
      <div className="pt-4 border-t border-slate-200 space-y-3 shrink-0">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span className="truncate">{currentUser.name}</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5 truncate">
            {currentUser.email || currentUser.username}
          </p>
        </div>

        {onLogout && (
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors border border-red-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar System</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200/80 p-4 flex-col shrink-0 min-h-[calc(100vh-65px)]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div 
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
          />

          {/* Drawer Sidebar Content */}
          <div className="relative w-72 max-w-[80vw] bg-white h-full p-4 shadow-2xl flex flex-col z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
