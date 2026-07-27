import React, { useState } from 'react';
import { BudgetProposal, UserRole } from '../../types';
import { Landmark, CheckCircle2, Clock, Plus, X, ShieldAlert, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

interface BudgetApprovalManagerProps {
  proposals: BudgetProposal[];
  currentRole: UserRole;
  onApproveManager: (id: string, notes: string) => void;
  onApproveDirektur: (id: string, notes: string) => void;
  onReject: (id: string, notes: string) => void;
  onCreateProposal: (newProp: BudgetProposal) => void;
  onDeleteProposal?: (id: string) => void;
}

export const BudgetApprovalManager: React.FC<BudgetApprovalManagerProps> = ({
  proposals,
  currentRole,
  onApproveManager,
  onApproveDirektur,
  onReject,
  onCreateProposal,
  onDeleteProposal
}) => {
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BudgetProposal | null>(null);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState<any>('Operasional');
  const [totalAmount, setTotalAmount] = useState<number>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || totalAmount <= 0) return;

    const newProp: BudgetProposal = {
      id: `bg-${Date.now()}`,
      proposalNumber: `PRP/2026/07/${Math.floor(100 + Math.random() * 900)}`,
      title,
      department,
      proposedBy: 'Staff Admin',
      dateProposed: new Date().toISOString().split('T')[0],
      totalAmount,
      status: 'pending_manager',
      items: [
        { description: title, qty: 1, unitPrice: totalAmount, total: totalAmount }
      ]
    };

    onCreateProposal(newProp);
    setShowModal(false);
    setTitle('');
    setTotalAmount(0);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-blue-600" />
            Sistem Anggaran & Approval Flow Berjenjang
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Alur Persetujuan Pengadaan & Anggaran: Staff Proposal → Manager Review → Direktur Approval → Pencairan FMS.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Pengajuan Anggaran Baru</span>
        </button>
      </div>

      {/* Workflow Legend */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap items-center justify-around gap-2 text-xs">
        <div className="flex items-center gap-2 font-medium text-slate-700">
          <span className="w-2 h-2 rounded-full bg-slate-400" /> 1. Staff Input Proposal
        </div>
        <span className="text-slate-300">→</span>
        <div className="flex items-center gap-2 font-medium text-amber-700">
          <span className="w-2 h-2 rounded-full bg-amber-500" /> 2. Review Manager Operasional
        </div>
        <span className="text-slate-300">→</span>
        <div className="flex items-center gap-2 font-medium text-indigo-700">
          <span className="w-2 h-2 rounded-full bg-indigo-500" /> 3. Approval Direktur Utama
        </div>
        <span className="text-slate-300">→</span>
        <div className="flex items-center gap-2 font-medium text-emerald-700">
          <span className="w-2 h-2 rounded-full bg-emerald-500" /> 4. Pencairan Dana FMS
        </div>
      </div>

      {/* Proposals List */}
      <div className="space-y-3">
        {proposals.map(prop => (
          <div key={prop.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">{prop.proposalNumber}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-[10px] font-bold">
                    {prop.department}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm mt-0.5">{prop.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Pengusul: {prop.proposedBy} • Tgl: {prop.dateProposed}</p>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-500 block">Total Pengajuan:</span>
                <span className="text-lg font-extrabold text-blue-600">Rp {prop.totalAmount.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {/* Approval Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Status Proposal:</span>
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                  prop.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                  prop.status === 'pending_direktur' ? 'bg-indigo-100 text-indigo-800' :
                  prop.status === 'pending_manager' ? 'bg-amber-100 text-amber-800' :
                  'bg-rose-100 text-rose-800'
                }`}>
                  {prop.status}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {onDeleteProposal && (
                  <button
                    onClick={() => setDeleteTarget(prop)}
                    className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                    title="Hapus Proposal Anggaran"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                {prop.status === 'pending_manager' && (currentRole === 'manager' || currentRole === 'admin_keuangan') && (
                  <button
                    onClick={() => onApproveManager(prop.id, 'Disetujui Manager Operasional')}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm cursor-pointer"
                  >
                    ACC Manager (Ke Direktur)
                  </button>
                )}

                {(prop.status === 'pending_direktur' || (prop.status === 'pending_manager' && (currentRole === 'direktur' || currentRole === 'super_admin'))) && (currentRole === 'direktur' || currentRole === 'super_admin') && (
                  <button
                    onClick={() => onApproveDirektur(prop.id, 'ACC Final Direktur - Pencairan FMS')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ACC Final Direktur & Cairkan
                  </button>
                )}

                {(prop.status === 'pending_manager' || prop.status === 'pending_direktur') && (currentRole === 'manager' || currentRole === 'direktur' || currentRole === 'super_admin') && (
                  <button
                    onClick={() => onReject(prop.id, 'Pengajuan Anggaran Ditolak')}
                    className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-medium rounded-lg cursor-pointer"
                  >
                    Tolak
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal New Proposal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Form Pengajuan Anggaran Baru</h3>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Judul Pengajuan</label>
                <input
                  type="text"
                  placeholder="Contoh: Pengadaan 5 Unit AC Ruang Kelas..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Departemen / Divisi</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Operasional">Operasional</option>
                  <option value="Akademik">Akademik</option>
                  <option value="Marketing">Marketing</option>
                  <option value="HRD/General">HRD/General</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Total Estimasi Anggaran (Rp)</label>
                <input
                  type="number"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg"
                >
                  Kirim Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Proposal Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Pengajuan Anggaran"
        message={`Apakah Anda yakin ingin menghapus pengajuan anggaran ${deleteTarget?.proposalNumber} (${deleteTarget?.title}) sebesar Rp ${(deleteTarget?.totalAmount || 0).toLocaleString('id-ID')}?`}
        confirmLabel="Ya, Hapus Pengajuan"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && onDeleteProposal) {
            onDeleteProposal(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

    </div>
  );
};
