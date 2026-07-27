import React from 'react';
import { UserRole, UserProfile } from '../../types';
import { 
  Building2, 
  Database, 
  History, 
  Menu,
  LogOut,
  User,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

interface HeaderProps {
  currentUser: UserProfile;
  selectedBranch: string;
  onBranchChange: (branch: string) => void;
  onOpenAuditLog: () => void;
  onOpenCloudDbModal: () => void;
  onToggleMobileMenu?: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  selectedBranch,
  onBranchChange,
  onOpenAuditLog,
  onOpenCloudDbModal,
  onToggleMobileMenu,
  onLogout
}) => {
  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'super_admin':
        return <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">Super Admin</span>;
      case 'direktur':
        return <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200">Direktur</span>;
      case 'manager':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">Manager</span>;
      case 'admin_keuangan':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">Admin Keuangan</span>;
      case 'admin_akademik':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-200">Admin Akademik</span>;
      case 'tutor':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200">Tutor Pengajar</span>;
      case 'orang_tua':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">Orang Tua / Siswa</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">{r}</span>;
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-6 py-2.5 transition-all">
      <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
        
        {/* Left: Mobile Toggle & Brand & Branch */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu Button */}
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              title="Buka Menu Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm shadow-md shadow-blue-500/20">
              S
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                  SMU
                </h1>
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  v2.6 Enterprise
                </span>
              </div>
              <p className="text-[10px] text-slate-500 hidden sm:block">
                System Management Universal
              </p>
            </div>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden md:block mx-1" />

          {/* Branch Dropdown */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100/80 px-2.5 py-1.5 rounded-lg border border-slate-200">
            <Building2 className="w-3.5 h-3.5 text-blue-600" />
            <select
              value={selectedBranch}
              onChange={(e) => onBranchChange(e.target.value)}
              className="bg-transparent font-medium focus:outline-none cursor-pointer text-slate-800 text-xs"
            >
              <option value="Semua Cabang">Semua Cabang</option>
              <option value="Kantor Pusat - Jakarta">Kantor Pusat - Jakarta</option>
              <option value="Cabang Bandung">Cabang Bandung</option>
              <option value="Cabang Surabaya">Cabang Surabaya</option>
            </select>
          </div>
        </div>

        {/* Right: Quick Tools & Current User Info & Logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Cloud Database Status Button (Super Admin / Direktur / Manager Only) */}
          {(currentUser.role === 'super_admin' || currentUser.role === 'direktur' || currentUser.role === 'manager' || currentUser.isSuperAdmin) && (
            <button
              onClick={onOpenCloudDbModal}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 transition-colors cursor-pointer"
              title="Status Database Cloud Firestore (Online)"
            >
              <Database className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
              <span>Cloud DB Online</span>
            </button>
          )}

          {/* Audit Trail Button (Highest Access Roles Only) */}
          {(currentUser.role === 'super_admin' || currentUser.role === 'direktur' || currentUser.role === 'manager' || currentUser.isSuperAdmin) && (
            <button
              onClick={onOpenAuditLog}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
              title="Lihat Audit Trail"
            >
              <History className="w-3.5 h-3.5 text-indigo-600" />
              <span>Audit Trail</span>
            </button>
          )}

          {/* User Profile Pill */}
          <div className="flex items-center gap-2 bg-slate-100/90 pl-3 pr-2 py-1 rounded-xl border border-slate-200">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-900 leading-none">{currentUser.name}</p>
              <div className="mt-0.5">{getRoleBadge(currentUser.role)}</div>
            </div>
            
            <button
              onClick={onLogout}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors"
              title="Keluar / Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Keluar</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
