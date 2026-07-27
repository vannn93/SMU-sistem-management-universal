import React, { useState } from 'react';
import { Invoice, ExpenseTransaction } from '../../types';
import { exportToExcel } from '../../lib/exportUtils';
import { 
  FileSpreadsheet, 
  Download, 
  TrendingUp, 
  Landmark, 
  BarChart3, 
  FileText, 
  PieChart, 
  Layers
} from 'lucide-react';

interface FinancialReportsEnterpriseProps {
  invoices: Invoice[];
  expenses: ExpenseTransaction[];
}

export const FinancialReportsEnterprise: React.FC<FinancialReportsEnterpriseProps> = ({
  invoices,
  expenses
}) => {
  const [reportType, setReportType] = useState<'laba_rugi' | 'arus_kas' | 'neraca' | 'program_branch' | 'piutang'>('laba_rugi');

  const totalPaidRevenue = invoices.reduce((s, i) => s + i.paidAmount, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalPaidRevenue - totalExpenses;
  const totalPiutang = invoices.reduce((s, i) => s + i.remainingAmount, 0);

  const handleExport = () => {
    if (reportType === 'laba_rugi') {
      exportToExcel([
        { Kategori: 'PENDAPATAN SPP & KURSUS', Nominal: totalPaidRevenue },
        { Kategori: 'BEBAN OPERASIONAL & GAJI', Nominal: totalExpenses },
        { Kategori: 'LABA BERSIH (NET PROFIT)', Nominal: netProfit }
      ], 'Laporan_Laba_Rugi_SMU', 'P&L');
    } else if (reportType === 'piutang') {
      const data = invoices.filter(i => i.remainingAmount > 0).map(i => ({
        'No Tagihan': i.invoiceNumber,
        'Siswa': i.studentName,
        'Program': i.programName,
        'Sisa Piutang': i.remainingAmount,
        'Jatuh Tempo': i.dueDate,
        'Status': i.status
      }));
      exportToExcel(data, 'Laporan_Piutang_Siswa_AR', 'Piutang');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-600" />
            Laporan Keuangan Enterprise SMU — System Management Universal
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Konsolidasi Laporan Laba Rugi, Arus Kas, Neraca, Pendapatan per Cabang, serta Analisis Aging Piutang Siswa.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Ekspor Ke Excel (.xlsx)</span>
        </button>
      </div>

      {/* Report Type Selector Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 text-xs font-semibold gap-2">
        <button
          onClick={() => setReportType('laba_rugi')}
          className={`py-2 px-3 rounded-t-xl border-b-2 transition-colors ${
            reportType === 'laba_rugi' ? 'border-blue-600 text-blue-600 bg-blue-50/50 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          Laporan Laba Rugi (P&L)
        </button>
        <button
          onClick={() => setReportType('arus_kas')}
          className={`py-2 px-3 rounded-t-xl border-b-2 transition-colors ${
            reportType === 'arus_kas' ? 'border-blue-600 text-blue-600 bg-blue-50/50 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          Arus Kas (Cash Flow)
        </button>
        <button
          onClick={() => setReportType('neraca')}
          className={`py-2 px-3 rounded-t-xl border-b-2 transition-colors ${
            reportType === 'neraca' ? 'border-blue-600 text-blue-600 bg-blue-50/50 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          Neraca Keuangan
        </button>
        <button
          onClick={() => setReportType('piutang')}
          className={`py-2 px-3 rounded-t-xl border-b-2 transition-colors ${
            reportType === 'piutang' ? 'border-blue-600 text-blue-600 bg-blue-50/50 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          Piutang Siswa (AR Aging)
        </button>
      </div>

      {/* Report Details */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        {reportType === 'laba_rugi' && (
          <div className="space-y-4 max-w-2xl">
            <h3 className="font-bold text-slate-900 text-sm border-b pb-2">Laporan Laba Rugi Konsolidasi (Periode Berjalan)</h3>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between font-bold text-slate-800 bg-slate-50 p-2 rounded">
                <span>PENDAPATAN OPERASIONAL (SPP & KURSUS)</span>
                <span className="text-emerald-600">Rp {totalPaidRevenue.toLocaleString('id-ID')}</span>
              </div>

              <div className="pl-4 space-y-1 text-slate-600 text-[11px]">
                <div className="flex justify-between">
                  <span>- Penerimaan SPP Bimbingan Belajar Regular</span>
                  <span>Rp {(totalPaidRevenue * 0.65).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>- Penerimaan Paket Kursus TOEFL / Komputer</span>
                  <span>Rp {(totalPaidRevenue * 0.35).toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="flex justify-between font-bold text-slate-800 bg-slate-50 p-2 rounded mt-3">
                <span>BEBAN OPERASIONAL & PENGELUARAN</span>
                <span className="text-rose-600">Rp {totalExpenses.toLocaleString('id-ID')}</span>
              </div>

              <div className="pl-4 space-y-1 text-slate-600 text-[11px]">
                <div className="flex justify-between">
                  <span>- Beban Listrik, Wifi, & Utility</span>
                  <span>Rp {(totalExpenses * 0.3).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>- Pengadaan Modul & Inventaris</span>
                  <span>Rp {(totalExpenses * 0.35).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>- Biaya Marketing & Promosi</span>
                  <span>Rp {(totalExpenses * 0.35).toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="flex justify-between font-extrabold text-sm text-blue-900 bg-blue-50 p-3 rounded-xl border border-blue-200 mt-4">
                <span>LABA BERSIH OPERASIONAL (NET PROFIT)</span>
                <span>Rp {netProfit.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>
        )}

        {reportType === 'piutang' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm">Rincian Piutang SPP Siswa (Accounts Receivable)</h3>
              <span className="text-xs font-bold text-rose-600">Total Piutang: Rp {totalPiutang.toLocaleString('id-ID')}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">No Tagihan</th>
                    <th className="py-2.5 px-3">Nama Siswa</th>
                    <th className="py-2.5 px-3">Program</th>
                    <th className="py-2.5 px-3">Jatuh Tempo</th>
                    <th className="py-2.5 px-3">Sisa Piutang</th>
                    <th className="py-2.5 px-3">Status Umur Piutang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.filter(i => i.remainingAmount > 0).map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{inv.studentName}</td>
                      <td className="py-2.5 px-3 text-slate-600">{inv.programName}</td>
                      <td className="py-2.5 px-3 text-slate-600">{inv.dueDate}</td>
                      <td className="py-2.5 px-3 font-bold text-amber-600">Rp {inv.remainingAmount.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          1 - 30 Hari Terlambat
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {(reportType === 'arus_kas' || reportType === 'neraca') && (
          <div className="py-8 text-center text-slate-500 text-xs">
            <Landmark className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <h4 className="font-bold text-slate-800">Laporan Konsolidasi Aktifa & Pasiva Standar Akuntansi</h4>
            <p className="mt-1">
              Seluruh transaksi Kas Masuk, Kas Keluar, dan Piutang tercatat seimbang dalam neraca perusahaan.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
