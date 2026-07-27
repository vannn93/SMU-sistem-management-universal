import React from 'react';
import { Invoice, ExpenseTransaction, Student } from '../../types';
import { 
  Receipt, 
  Sparkles, 
  PlusCircle, 
  DollarSign, 
  AlertCircle, 
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Download
} from 'lucide-react';

interface AdminKeuanganDashboardProps {
  invoices: Invoice[];
  expenses: ExpenseTransaction[];
  students: Student[];
  onTriggerAutoBilling: () => void;
  onNavigateToTab: (tab: any) => void;
}

export const AdminKeuanganDashboard: React.FC<AdminKeuanganDashboardProps> = ({
  invoices,
  expenses,
  students,
  onTriggerAutoBilling,
  onNavigateToTab
}) => {
  const unpaidInvoices = invoices.filter(i => i.status === 'unpaid' || i.status === 'overdue' || i.status === 'partial');
  const paidInvoices = invoices.filter(i => i.status === 'paid');
  
  const totalPaidAmount = invoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const totalUnpaidAmount = invoices.reduce((sum, i) => sum + i.remainingAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* Auto Billing Engine Banner */}
      <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Financial Engine • Billing Engine Otomatis
            </div>
            <h2 className="text-xl lg:text-2xl font-bold tracking-tight">
              Pusat Tagihan SPP Bulanan & Cashflow Management
            </h2>
            <p className="text-xs lg:text-sm text-slate-300 mt-1 max-w-xl">
              Sistem secara otomatis menerbitkan tagihan SPP bulanan setiap tanggal 1 untuk seluruh siswa aktif tanpa input manual, lengkap dengan denda dan beasiswa.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch gap-2">
            <button
              onClick={onTriggerAutoBilling}
              className="px-4 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 animate-bounce" />
              <span>Eksekusi Billing Otomatis SPP Tgl 1</span>
            </button>
            <button
              onClick={() => onNavigateToTab('finance_autobilling')}
              className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition-all flex items-center justify-center gap-1.5"
            >
              <span>Kelola Semua Tagihan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total SPP Terkumpul Bulan Ini</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">
              Rp {totalPaidAmount.toLocaleString('id-ID')}
            </span>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">
              {paidInvoices.length} Lunas / Selesai
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Tunggakan / Piutang SPP (AR)</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-amber-600">
              Rp {totalUnpaidAmount.toLocaleString('id-ID')}
            </span>
            <p className="text-[11px] text-amber-700 font-medium mt-1">
              {unpaidInvoices.length} Tagihan Belum Lunas
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Pengeluaran Kas (Bulan Ini)</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">
              Rp {expenses.reduce((s, e) => s + e.amount, 0).toLocaleString('id-ID')}
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              {expenses.length} Transaksi Tercatat
            </p>
          </div>
        </div>

      </div>

      {/* Unpaid Invoices Quick Action Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Receipt className="w-4 h-4 text-blue-600" />
              Daftar Tagihan Siswa Menunggu Pembayaran (Multi-Method: Cash, QRIS, VA, Transfer)
            </h3>
            <p className="text-xs text-slate-500">Klik tombol bayar untuk mencatat transaksi masuk secara instan</p>
          </div>
          <button
            onClick={() => onNavigateToTab('finance_autobilling')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            Lihat Semua Tagihan ({invoices.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
              <tr>
                <th className="py-2.5 px-3">No Tagihan</th>
                <th className="py-2.5 px-3">Siswa & Program</th>
                <th className="py-2.5 px-3">Jatuh Tempo</th>
                <th className="py-2.5 px-3">Tagihan Net</th>
                <th className="py-2.5 px-3">Sisa Tagihan</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Aksi FMS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {unpaidInvoices.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-mono font-medium text-slate-900">{inv.invoiceNumber}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{inv.studentName}</div>
                    <div className="text-[11px] text-slate-500">{inv.programName}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-600">{inv.dueDate}</td>
                  <td className="py-3 px-3 font-semibold text-slate-900">Rp {inv.netAmount.toLocaleString('id-ID')}</td>
                  <td className="py-3 px-3 font-bold text-amber-600">Rp {inv.remainingAmount.toLocaleString('id-ID')}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      inv.status === 'overdue' ? 'bg-rose-100 text-rose-800' :
                      inv.status === 'partial' ? 'bg-amber-100 text-amber-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => onNavigateToTab('finance_autobilling')}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-medium text-[11px] rounded-lg shadow-sm transition-colors"
                    >
                      Proses Bayar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
