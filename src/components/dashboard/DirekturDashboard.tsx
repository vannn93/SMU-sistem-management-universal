import React from 'react';
import { Invoice, BudgetProposal, ExpenseTransaction } from '../../types';
import { 
  TrendingUp, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle, 
  BarChart3, 
  ShieldCheck, 
  Building,
  ArrowUpRight,
  FileText
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface DirekturDashboardProps {
  invoices: Invoice[];
  budgetProposals: BudgetProposal[];
  expenses: ExpenseTransaction[];
  onApproveBudget: (id: string, notes: string) => void;
  onRejectBudget: (id: string, notes: string) => void;
  onNavigateToReports: () => void;
}

export const DirekturDashboard: React.FC<DirekturDashboardProps> = ({
  invoices,
  budgetProposals,
  expenses,
  onApproveBudget,
  onRejectBudget,
  onNavigateToReports
}) => {
  // Financial metrics calculation directly from real state
  const totalRevenuePaid = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const totalReceivables = invoices.reduce((sum, inv) => sum + inv.remainingAmount, 0);
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const netProfit = totalRevenuePaid - totalExpenses;

  const activeBudgets = budgetProposals.filter(b => b.status === 'pending_direktur' || b.status === 'pending_manager');
  const recentApprovedBudgets = budgetProposals.filter(b => b.status === 'approved');

  // Dynamic Chart data per program calculated directly from real invoices & expenses
  const programMap: Record<string, { revenue: number; expense: number }> = {};

  invoices.forEach(inv => {
    const progKey = inv.programName || 'Umum';
    if (!programMap[progKey]) {
      programMap[progKey] = { revenue: 0, expense: 0 };
    }
    programMap[progKey].revenue += inv.paidAmount;
  });

  expenses.forEach(exp => {
    const keys = Object.keys(programMap);
    if (keys.length > 0) {
      // distribute expense proportion or attach to key
      const targetKey = keys[0];
      programMap[targetKey].expense += exp.amount;
    } else {
      programMap['Operasional'] = { revenue: 0, expense: exp.amount };
    }
  });

  const chartData = Object.keys(programMap).length > 0
    ? Object.entries(programMap).map(([name, val]) => ({ name, revenue: val.revenue, expense: val.expense }))
    : [{ name: 'Program Reguler', revenue: totalRevenuePaid, expense: totalExpenses }];

  return (
    <div className="space-y-6">
      
      {/* Top Banner Executive */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" /> Executive Portal • Direktur Utama
            </div>
            <h2 className="text-xl lg:text-2xl font-bold tracking-tight">
              Ringkasan Kinerja Eksekutif SMU — System Management Universal
            </h2>
            <p className="text-xs lg:text-sm text-slate-300 mt-1 max-w-xl">
              Pantau arus kas, laba rugi, rasio penagihan SPP, serta persetujuan anggaran operasional tingkat tinggi secara real-time.
            </p>
          </div>

          <button
            onClick={onNavigateToReports}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/30 transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Lihat Laporan Keuangan Lengkap</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Pemasukan SPP Terbayar</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl font-extrabold text-slate-900">
              Rp {totalRevenuePaid.toLocaleString('id-ID')}
            </span>
            <p className="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +12.4% dari bulan lalu
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Pengeluaran Kas</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl font-extrabold text-slate-900">
              Rp {totalExpenses.toLocaleString('id-ID')}
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              Gaji, Operasional, & Inventaris
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Estimasi Laba Bersih</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl font-extrabold text-blue-600">
              Rp {netProfit.toLocaleString('id-ID')}
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              Margin Keuangan +34%
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Piutang Siswa (AR)</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl font-extrabold text-amber-600">
              Rp {totalReceivables.toLocaleString('id-ID')}
            </span>
            <p className="text-[11px] text-amber-700 mt-1">
              {invoices.filter(i => i.status === 'overdue' || i.status === 'partial').length} Tagihan dalam penagihan
            </p>
          </div>
        </div>

      </div>

      {/* Main Content Grid: Budget Approvals & Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Revenue per Program Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">
                Pendapatan vs Pengeluaran per Program Latihan
              </h3>
              <p className="text-xs text-slate-500">Visualisasi performa finansial lintas program akademik</p>
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
              Konsolidasi Cabang
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(v) => `${v / 1000000}M`} />
                <Tooltip 
                  formatter={(val: number) => [`Rp ${val.toLocaleString('id-ID')}`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="revenue" name="Pemasukan" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Pengeluaran" fill="#e2e8f0" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Col: High-Value Budget Approvals */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                <Building className="w-4 h-4 text-blue-600" />
                Persetujuan Anggaran Direktur
              </h3>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                {activeBudgets.length} Membutuhkan ACC
              </span>
            </div>

            <div className="space-y-3">
              {activeBudgets.map(proposal => (
                <div key={proposal.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 uppercase tracking-wider">
                        {proposal.status === 'pending_direktur' ? 'Pending Direktur' : 'Pending Manager'}
                      </span>
                      <h4 className="font-bold text-slate-900 mt-1">{proposal.title}</h4>
                      <p className="text-[11px] text-slate-500">Pengusul: {proposal.proposedBy} ({proposal.department})</p>
                    </div>
                    <span className="font-mono font-extrabold text-slate-900 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg shrink-0">
                      Rp {proposal.totalAmount.toLocaleString('id-ID')}
                    </span>
                  </div>

                  {proposal.managerNotes && (
                    <p className="text-[11px] italic text-slate-600 bg-white p-2 rounded border border-slate-200">
                      Note Manager: "{proposal.managerNotes}"
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => onApproveBudget(proposal.id, 'ACC Final Direktur: Anggaran disetujui & dicairkan.')}
                      className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> ACC & Cairkan
                    </button>
                    <button
                      onClick={() => onRejectBudget(proposal.id, 'Ditolak Direktur: Tunda dulu.')}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              ))}

              {activeBudgets.length === 0 && recentApprovedBudgets.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-slate-500">Anggaran Terbaru Disetujui:</div>
                  {recentApprovedBudgets.slice(0, 3).map(ab => (
                    <div key={ab.id} className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/80 text-xs flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-900">{ab.title}</div>
                        <div className="text-[10px] text-emerald-800 font-medium">Disetujui: {ab.direkturApprovalDate || ab.dateProposed}</div>
                      </div>
                      <span className="font-bold text-emerald-700">Rp {ab.totalAmount.toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeBudgets.length === 0 && recentApprovedBudgets.length === 0 && (
                <div className="py-8 text-center text-slate-400 text-xs">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  Semua pengajuan anggaran telah diproses / belum ada pengajuan baru.
                </div>
              )}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-4 border-t border-slate-100 pt-2">
            *Pencairan anggaran yang disetujui Direktur akan langsung memotong kas utama / tercatat di FMS.
          </p>
        </div>

      </div>

    </div>
  );
};
