import React from 'react';
import { BudgetProposal, Student, PettyCashRecord, TutorHonorRecord } from '../../types';
import { 
  Building2, 
  Users, 
  Wallet, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

interface ManagerDashboardProps {
  students: Student[];
  budgetProposals: BudgetProposal[];
  pettyCash: PettyCashRecord[];
  tutorHonors: TutorHonorRecord[];
  onApproveBudgetManager: (id: string, notes: string) => void;
  onNavigateToTab: (tab: any) => void;
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({
  students,
  budgetProposals,
  pettyCash,
  tutorHonors,
  onApproveBudgetManager,
  onNavigateToTab
}) => {
  const activeStudentsCount = students.filter(s => s.status === 'active').length;
  const pendingManagerProposals = budgetProposals.filter(p => p.status === 'pending_manager');
  const currentPettyBalance = pettyCash.length > 0 ? pettyCash[pettyCash.length - 1].balanceAfter : 0;
  const unapprovedTutorHonors = tutorHonors.filter(th => th.status === 'calculated');

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-1">
            <Building2 className="w-3.5 h-3.5" /> Operations & Academic Management
          </div>
          <h2 className="text-xl font-bold text-slate-900">Dashboard Manager Operasional</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola operasional harian cabang, persetujuan anggaran staff, presensi tutor, dan ketersediaan petty cash.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateToTab('finance_budget')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
          >
            <span>Kelola Semua Anggaran</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Siswa Aktif Terdaftar</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{activeStudentsCount} Siswa</span>
            <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
              100% Retensi
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Proposal Anggaran Pending</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-amber-600">{pendingManagerProposals.length} Pengajuan</span>
            <span className="text-xs text-amber-700 font-medium">Butuh Review</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Sisa Saldo Kas Kecil (Petty Cash)</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-slate-900">Rp {currentPettyBalance.toLocaleString('id-ID')}</span>
            <span className="text-xs text-blue-600 font-medium">Kas Operasional</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Honor Tutor Menunggu Verifikasi</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-purple-600">{unapprovedTutorHonors.length} Berkas</span>
            <span className="text-xs text-purple-700 font-medium">Bulan Berjalan</span>
          </div>
        </div>

      </div>

      {/* Main Approval Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            Pengajuan Anggaran Dari Staff (Tahap 1 Review Manager)
          </h3>
          <span className="text-xs text-slate-500">Gunakan tombol aksi untuk meneruskan ke Direktur</span>
        </div>

        <div className="space-y-3">
          {pendingManagerProposals.map(proposal => (
            <div key={proposal.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">{proposal.title}</span>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-xs font-medium">
                    {proposal.department}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Pengusul: <strong className="text-slate-700">{proposal.proposedBy}</strong> • Tgl: {proposal.dateProposed}
                </p>
                <div className="mt-2 text-xs text-slate-600">
                  Total Nilai: <span className="font-extrabold text-blue-600">Rp {proposal.totalAmount.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onApproveBudgetManager(proposal.id, 'Disetujui Manager Operasional, diteruskan ke Direktur.')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Disetujui (Teruskan ke Direktur)
                </button>
              </div>
            </div>
          ))}

          {pendingManagerProposals.length === 0 && (
            <div className="py-8 text-center text-slate-400 text-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              Tidak ada pengajuan anggaran staff yang tertunda.
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
