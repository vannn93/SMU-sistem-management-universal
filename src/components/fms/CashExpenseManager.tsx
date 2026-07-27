import React, { useState } from 'react';
import { ExpenseTransaction, PettyCashRecord } from '../../types';
import { exportToExcel } from '../../lib/exportUtils';
import { ConfirmModal } from '../common/ConfirmModal';
import { Wallet, Plus, Download, TrendingDown, ArrowUpRight, ArrowDownRight, Tag, Trash2, Edit2 } from 'lucide-react';

interface CashExpenseManagerProps {
  expenses: ExpenseTransaction[];
  pettyCash: PettyCashRecord[];
  onAddExpense: (newExp: ExpenseTransaction) => void;
  onUpdateExpense?: (updatedExp: ExpenseTransaction) => void;
  onTopupPettyCash: (amount: number, description: string) => void;
  onDeleteExpense?: (id: string) => void;
}

export const CashExpenseManager: React.FC<CashExpenseManagerProps> = ({
  expenses,
  pettyCash,
  onAddExpense,
  onUpdateExpense,
  onTopupPettyCash,
  onDeleteExpense
}) => {
  const [activeTab, setActiveTab] = useState<'kas_keluar' | 'petty_cash'>('kas_keluar');
  const [showAddExpModal, setShowAddExpModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseTransaction | null>(null);
  const [showTopupModal, setShowTopupModal] = useState(false);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<ExpenseTransaction | null>(null);

  // Form State
  const [category, setCategory] = useState<any>('operasional');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [source, setSource] = useState<any>('kas_utama');

  const [topupAmount, setTopupAmount] = useState<number>(1000000);

  const currentPettyBalance = pettyCash.length > 0 ? pettyCash[pettyCash.length - 1].balanceAfter : 0;

  const openAddModal = () => {
    setEditingExpense(null);
    setCategory('operasional');
    setDescription('');
    setAmount(0);
    setSource('kas_utama');
    setShowAddExpModal(true);
  };

  const openEditModal = (exp: ExpenseTransaction) => {
    setEditingExpense(exp);
    setCategory(exp.category);
    setDescription(exp.description);
    setAmount(exp.amount);
    setSource(exp.paymentSource);
    setShowAddExpModal(true);
  };

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0) return;

    if (editingExpense) {
      const updated: ExpenseTransaction = {
        ...editingExpense,
        category,
        description,
        amount,
        paymentSource: source
      };
      if (onUpdateExpense) onUpdateExpense(updated);
    } else {
      const newExp: ExpenseTransaction = {
        id: `exp-${Date.now()}`,
        transactionNumber: `EXP/2026/07/${Math.floor(100 + Math.random() * 900)}`,
        date: new Date().toISOString().split('T')[0],
        category,
        description,
        amount,
        paymentSource: source,
        requestedBy: 'Admin Keuangan',
        approvedBy: 'Budi Santoso (Manager)'
      };
      onAddExpense(newExp);
    }

    setShowAddExpModal(false);
    setDescription('');
    setAmount(0);
  };

  const handleTopupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTopupPettyCash(topupAmount, 'Topup Kas Kecil dari Kas Utama');
    setShowTopupModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-blue-600" />
            Kas Keluar, Pengeluaran Operasional & Petty Cash
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pencatatan beban operasional, akademik, marketing, serta mutasi saldo Petty Cash (Kas Kecil).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openAddModal}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat Pengeluaran Kas</span>
          </button>
          <button
            onClick={() => setShowTopupModal(true)}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Topup Petty Cash</span>
          </button>
        </div>
      </div>

      {/* Petty Cash Banner */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-xs font-medium text-blue-800">Saldo Petty Cash (Kas Kecil) Saat Ini:</span>
          <div className="text-2xl font-extrabold text-blue-900 mt-0.5">
            Rp {currentPettyBalance.toLocaleString('id-ID')}
          </div>
        </div>
        <span className="text-xs text-blue-700 bg-white px-3 py-1.5 rounded-xl border border-blue-200 font-medium">
          Digunakan untuk pengeluaran riil harian kantor
        </span>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('kas_keluar')}
          className={`py-2.5 px-4 border-b-2 transition-colors ${
            activeTab === 'kas_keluar' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          Buku Pengeluaran Kas (Expenses)
        </button>
        <button
          onClick={() => setActiveTab('petty_cash')}
          className={`py-2.5 px-4 border-b-2 transition-colors ${
            activeTab === 'petty_cash' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-500'
          }`}
        >
          Ledger Mutasi Petty Cash ({pettyCash.length})
        </button>
      </div>

      {activeTab === 'kas_keluar' ? (
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
              <tr>
                <th className="py-2.5 px-3">No Transaksi</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Kategori</th>
                <th className="py-2.5 px-3">Keterangan</th>
                <th className="py-2.5 px-3">Sumber Kas</th>
                <th className="py-2.5 px-3">Jumlah (Rp)</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map(exp => (
                <tr key={exp.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-mono text-slate-900 font-bold">{exp.transactionNumber}</td>
                  <td className="py-3 px-3 text-slate-600">{exp.date}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-800">
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-900">{exp.description}</td>
                  <td className="py-3 px-3 text-slate-600 uppercase font-mono text-[11px]">{exp.paymentSource}</td>
                  <td className="py-3 px-3 font-extrabold text-rose-600">- Rp {exp.amount.toLocaleString('id-ID')}</td>
                  <td className="py-3 px-3 text-right space-x-1">
                    <button
                      onClick={() => openEditModal(exp)}
                      className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors cursor-pointer"
                      title="Edit Pengeluaran"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {onDeleteExpense && (
                      <button
                        onClick={() => setDeleteTarget(exp)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Pengeluaran"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Jenis Mutasi</th>
                <th className="py-2.5 px-3">Uraian / Deskripsi</th>
                <th className="py-2.5 px-3">Nominal (Rp)</th>
                <th className="py-2.5 px-3">Saldo Akhir</th>
                <th className="py-2.5 px-3">Petugas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pettyCash.map(pc => (
                <tr key={pc.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 text-slate-600">{pc.date}</td>
                  <td className="py-3 px-3">
                    {pc.type === 'in' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        TOPUP IN
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                        EXPENSE OUT
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-900">{pc.description}</td>
                  <td className={`py-3 px-3 font-bold ${pc.type === 'in' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {pc.type === 'in' ? '+' : '-'} Rp {pc.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">Rp {pc.balanceAfter.toLocaleString('id-ID')}</td>
                  <td className="py-3 px-3 text-slate-500">{pc.handledBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Expense Modal */}
      {showAddExpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Catat Pengeluaran Kas Baru</h3>
            <form onSubmit={handleAddExpenseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Kategori Pengeluaran</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="operasional">Operasional (Listrik/Wifi/Air)</option>
                  <option value="akademik">Akademik (Soal/Tryout/Sertifikat)</option>
                  <option value="marketing">Marketing & Iklan</option>
                  <option value="inventaris">Inventaris / Aset Modul</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Uraian Transaksi</label>
                <input
                  type="text"
                  placeholder="Contoh: Beli Spidol & Penghapus Boardmaker..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Jumlah Nominal (Rp)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Sumber Dana</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="kas_utama">Kas Utama (Cash)</option>
                  <option value="petty_cash">Petty Cash (Kas Kecil)</option>
                  <option value="bank_bca">Bank BCA</option>
                  <option value="bank_mandiri">Bank Mandiri</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddExpModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-rose-600 text-white font-bold rounded-lg"
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Topup Modal */}
      {showTopupModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Topup Saldo Petty Cash</h3>
            <form onSubmit={handleTopupSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nominal Topup (Rp)</label>
                <input
                  type="number"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTopupModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg"
                >
                  Eksekusi Topup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Transaksi Pengeluaran"
        message={`Apakah Anda yakin ingin menghapus transaksi pengeluaran ${deleteTarget?.transactionNumber} (${deleteTarget?.description}) sebesar Rp ${(deleteTarget?.amount || 0).toLocaleString('id-ID')}?`}
        confirmLabel="Ya, Hapus Transaksi"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && onDeleteExpense) {
            onDeleteExpense(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

    </div>
  );
};
