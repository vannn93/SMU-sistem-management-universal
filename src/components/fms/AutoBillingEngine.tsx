import React, { useState } from 'react';
import { Invoice, Student } from '../../types';
import { generateInvoicePDF, exportToExcel } from '../../lib/exportUtils';
import { ConfirmModal } from '../common/ConfirmModal';
import { 
  Receipt, 
  Sparkles, 
  Plus, 
  Search, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign,
  Filter,
  Trash2,
  Edit2
} from 'lucide-react';

interface AutoBillingEngineProps {
  invoices: Invoice[];
  students: Student[];
  onTriggerAutoBilling: () => void;
  onPayInvoice: (invoiceId: string, method: any, amount?: number) => void;
  onCreateInvoice: (newInv: Invoice) => void;
  onUpdateInvoice?: (updatedInv: Invoice) => void;
  onDeleteInvoice?: (id: string) => void;
}

export const AutoBillingEngine: React.FC<AutoBillingEngineProps> = ({
  invoices,
  students,
  onTriggerAutoBilling,
  onPayInvoice,
  onCreateInvoice,
  onUpdateInvoice,
  onDeleteInvoice
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [payModalInvoice, setPayModalInvoice] = useState<Invoice | null>(null);
  const [partialPayAmount, setPartialPayAmount] = useState<number>(0);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);

  // New/Edit Invoice Form state
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [monthPeriod, setMonthPeriod] = useState('Agustus 2026');
  const [grossFee, setGrossFee] = useState<number>(450000);
  const [discountVal, setDiscountVal] = useState<number>(0);
  const [scholarshipLabel, setScholarshipLabel] = useState('');
  const [lateFeeVal, setLateFeeVal] = useState<number>(0);

  const openCreateModal = () => {
    setEditingInvoice(null);
    setSelectedStudentId(students[0]?.id || '');
    setMonthPeriod('Agustus 2026');
    setGrossFee(450000);
    setDiscountVal(0);
    setScholarshipLabel('');
    setLateFeeVal(0);
    setShowCreateModal(true);
  };

  const openEditModal = (inv: Invoice) => {
    setEditingInvoice(inv);
    setSelectedStudentId(inv.studentId || students[0]?.id || '');
    setMonthPeriod(inv.monthPeriod || 'Agustus 2026');
    setGrossFee(inv.grossAmount || 0);
    setDiscountVal(inv.discountAmount || 0);
    setScholarshipLabel(inv.scholarshipName || '');
    setLateFeeVal(inv.lateFeeAmount || 0);
    setShowCreateModal(true);
  };

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.programName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleExportExcel = () => {
    const exportData = filteredInvoices.map(i => ({
      'No Tagihan': i.invoiceNumber,
      'Nama Siswa': i.studentName,
      'Program': i.programName,
      'Periode': i.monthPeriod,
      'Jatuh Tempo': i.dueDate,
      'Tagihan Gross': i.grossAmount,
      'Diskon/Beasiswa': i.discountAmount,
      'Denda': i.lateFeeAmount,
      'Tagihan Net': i.netAmount,
      'Sudah Dibayar': i.paidAmount,
      'Sisa Tagihan': i.remainingAmount,
      'Status': i.status.toUpperCase()
    }));
    exportToExcel(exportData, 'Laporan_Tagihan_SPP_SMU', 'Data SPP');
  };

  const handleExecutePayment = () => {
    if (payModalInvoice && partialPayAmount > 0) {
      onPayInvoice(payModalInvoice.id, 'transfer', partialPayAmount);
      setPayModalInvoice(null);
    }
  };

  const handleCreateNewInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find(s => s.id === selectedStudentId) || students[0];
    const net = grossFee - discountVal + lateFeeVal;

    if (editingInvoice) {
      const remaining = Math.max(0, net - (editingInvoice.paidAmount || 0));
      const status = remaining === 0 ? 'paid' : (editingInvoice.paidAmount || 0) > 0 ? 'partial' : 'unpaid';

      const updatedInv: Invoice = {
        ...editingInvoice,
        studentId: student ? student.id : editingInvoice.studentId,
        studentName: student ? student.fullName : editingInvoice.studentName,
        parentPhone: student ? student.parentPhone : editingInvoice.parentPhone,
        programName: student ? student.programName : editingInvoice.programName,
        monthPeriod,
        grossAmount: grossFee,
        discountAmount: discountVal,
        scholarshipName: scholarshipLabel,
        lateFeeAmount: lateFeeVal,
        netAmount: net,
        remainingAmount: remaining,
        status
      };

      if (onUpdateInvoice) {
        onUpdateInvoice(updatedInv);
      }
    } else {
      const newInv: Invoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber: `INV/2026/08/${Math.floor(100 + Math.random() * 900)}`,
        studentId: student ? student.id : 'std-1',
        studentName: student ? student.fullName : 'Siswa Umum',
        parentPhone: student ? student.parentPhone : '081234567890',
        programName: student ? student.programName : 'Program Reguler',
        monthPeriod: monthPeriod,
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
        grossAmount: grossFee,
        discountAmount: discountVal,
        scholarshipName: scholarshipLabel,
        lateFeeAmount: lateFeeVal,
        netAmount: net,
        paidAmount: 0,
        remainingAmount: net,
        status: 'unpaid',
        items: [
          { id: `item-${Date.now()}`, description: `Biaya ${student ? student.programName : 'Program'} - ${monthPeriod}`, amount: grossFee }
        ],
        paymentsHistory: []
      };

      onCreateInvoice(newInv);
    }

    setShowCreateModal(false);
  };

  const handleExecutePartialPayment = () => {
    if (!payModalInvoice) return;
    onPayInvoice(payModalInvoice.id, 'cash', partialPayAmount || payModalInvoice.remainingAmount);
    setPayModalInvoice(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Control Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-blue-600" />
            Modul Financial Engine: Billing SPP & Tagihan Siswa
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Menerbitkan SPP bulanan otomatis, mengelola potongan beasiswa, denda keterlambatan, dan pelunasan bertahap (cicilan).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onTriggerAutoBilling}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Auto-SPP Tgl 1</span>
          </button>
          
          <button
            onClick={openCreateModal}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Buat Tagihan Manual</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Excel</span>
          </button>
        </div>
      </div>

      {/* Filter and Table Container */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        
        {/* Search & Status Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari no invoice, nama siswa, atau program..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium text-slate-700 cursor-pointer"
            >
              <option value="ALL">Semua Status Tagihan</option>
              <option value="unpaid">Unpaid (Belum Lunas)</option>
              <option value="partial">Partial (Cicilan)</option>
              <option value="paid">Paid (Lunas)</option>
              <option value="overdue">Overdue (Terlambat)</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
              <tr>
                <th className="py-3 px-3">No Invoice</th>
                <th className="py-3 px-3">Nama Siswa & Program</th>
                <th className="py-3 px-3">Periode</th>
                <th className="py-3 px-3">Gross</th>
                <th className="py-3 px-3">Diskon / Denda</th>
                <th className="py-3 px-3">Tagihan Net</th>
                <th className="py-3 px-3">Sisa Tagihan</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{inv.studentName}</div>
                    <div className="text-[11px] text-slate-500">{inv.programName}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{inv.monthPeriod}</td>
                  <td className="py-3 px-3">Rp {inv.grossAmount.toLocaleString('id-ID')}</td>
                  <td className="py-3 px-3 text-[11px]">
                    {inv.discountAmount > 0 && <span className="text-emerald-600 block">- Rp {inv.discountAmount.toLocaleString('id-ID')}</span>}
                    {inv.lateFeeAmount > 0 && <span className="text-rose-600 block">+ Rp {inv.lateFeeAmount.toLocaleString('id-ID')}</span>}
                    {inv.discountAmount === 0 && inv.lateFeeAmount === 0 && '-'}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">Rp {inv.netAmount.toLocaleString('id-ID')}</td>
                  <td className="py-3 px-3 font-bold text-amber-600">Rp {inv.remainingAmount.toLocaleString('id-ID')}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      inv.status === 'paid' ? 'bg-emerald-100 text-emerald-800' :
                      inv.status === 'partial' ? 'bg-amber-100 text-amber-800' :
                      inv.status === 'overdue' ? 'bg-rose-100 text-rose-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right space-x-1 flex items-center justify-end gap-1">
                    <button
                      onClick={() => generateInvoicePDF(inv)}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
                      title="PDF Invoice"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {onDeleteInvoice && (
                      <button
                        onClick={() => setDeleteTarget(inv)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Invoice"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {inv.remainingAmount > 0 && (
                      <button
                        onClick={() => {
                          setPayModalInvoice(inv);
                          setPartialPayAmount(inv.remainingAmount);
                        }}
                        className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-medium text-[11px] rounded-lg shadow-sm cursor-pointer"
                      >
                        Terima Bayar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create Invoice Manual */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Buat Tagihan SPP / Biaya Manual Baru</h3>

            <form onSubmit={handleCreateNewInvoiceSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Pilih Siswa</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.fullName} ({s.programName})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Periode Tagihan</label>
                <input
                  type="text"
                  value={monthPeriod}
                  onChange={(e) => setMonthPeriod(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Tarif Gross (Rp)</label>
                  <input
                    type="number"
                    value={grossFee}
                    onChange={(e) => setGrossFee(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Diskon / Beasiswa (Rp)</label>
                  <input
                    type="number"
                    value={discountVal}
                    onChange={(e) => setDiscountVal(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Beasiswa / Alasan Diskon</label>
                <input
                  type="text"
                  placeholder="Contoh: Diskon Yatim 20%"
                  value={scholarshipLabel}
                  onChange={(e) => setScholarshipLabel(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white font-medium rounded-lg"
                >
                  Terbitkan Tagihan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Partial / Complete Payment Execution */}
      {payModalInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Input Penerimaan Pembayaran</h3>
            <p className="text-xs text-slate-500">
              {payModalInvoice.invoiceNumber} - {payModalInvoice.studentName}
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nominal Pembayaran (Bisa Cicilan / Partial)</label>
                <input
                  type="number"
                  value={partialPayAmount}
                  onChange={(e) => setPartialPayAmount(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold text-slate-900 text-sm"
                />
              </div>

              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Sisa Seharusnya:</span>
                <span className="font-bold">Rp {payModalInvoice.remainingAmount.toLocaleString('id-ID')}</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setPayModalInvoice(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  onClick={handleExecutePayment}
                  className="px-4 py-1.5 bg-emerald-600 text-white font-bold rounded-lg"
                >
                  Simpan Transaksi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Tagihan Invoice"
        message={`Apakah Anda yakin ingin menghapus tagihan invoice ${deleteTarget?.invoiceNumber} atas nama siswa ${deleteTarget?.studentName}?`}
        confirmLabel="Ya, Hapus Invoice"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && onDeleteInvoice) {
            onDeleteInvoice(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

    </div>
  );
};
