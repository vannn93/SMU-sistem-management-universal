import React, { useState } from 'react';
import { ProgramMaster, ProgramCategory, AcademicLevel } from '../../types';
import { TrendingUp, Plus, Edit2, Trash2, Search, Filter, BookOpen, Layers, Clock, CheckCircle2, XCircle, DollarSign } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

interface ProgramPricingManagerProps {
  programs: ProgramMaster[];
  onCreateProgram?: (program: ProgramMaster) => void;
  onUpdateProgram?: (program: ProgramMaster) => void;
  onDeleteProgram?: (programId: string) => void;
}

export const ProgramPricingManager: React.FC<ProgramPricingManagerProps> = ({
  programs = [],
  onCreateProgram,
  onUpdateProgram,
  onDeleteProgram
}) => {
  const safePrograms = Array.isArray(programs) ? programs : [];

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingProgram, setEditingProgram] = useState<ProgramMaster | null>(null);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<ProgramMaster | null>(null);

  // Form State
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProgramCategory>('regular');
  const [level, setLevel] = useState<AcademicLevel>('SD');
  const [monthlyFee, setMonthlyFee] = useState<number>(450000);
  const [packageFee, setPackageFee] = useState<number>(1200000);
  const [privateHourlyFee, setPrivateHourlyFee] = useState<number>(85000);
  const [sessionsCount, setSessionsCount] = useState<number>(12);
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Filtered Programs
  const filteredPrograms = safePrograms.filter(prg => {
    const matchesSearch = (prg.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (prg.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (prg.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || prg.category === selectedCategory;
    const matchesLevel = selectedLevel === 'all' || prg.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const openCreateModal = () => {
    setEditingProgram(null);
    setCode(`PRG-${Date.now().toString().slice(-4)}`);
    setName('');
    setCategory('regular');
    setLevel('SD');
    setMonthlyFee(450000);
    setPackageFee(1200000);
    setPrivateHourlyFee(85000);
    setSessionsCount(12);
    setDescription('');
    setIsActive(true);
    setShowModal(true);
  };

  const openEditModal = (prg: ProgramMaster) => {
    setEditingProgram(prg);
    setCode(prg.code);
    setName(prg.name);
    setCategory(prg.category);
    setLevel(prg.level);
    setMonthlyFee(prg.monthlyFee || 0);
    setPackageFee(prg.packageFee || 0);
    setPrivateHourlyFee(prg.privateHourlyFee || 0);
    setSessionsCount(prg.sessionsCount || 12);
    setDescription(prg.description || '');
    setIsActive(prg.isActive !== false);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      alert('Mohon isi kode dan nama program.');
      return;
    }

    const programData: ProgramMaster = {
      id: editingProgram ? editingProgram.id : `prg-${Date.now()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      category,
      level,
      monthlyFee: Number(monthlyFee) || 0,
      packageFee: Number(packageFee) || 0,
      privateHourlyFee: Number(privateHourlyFee) || 0,
      sessionsCount: Number(sessionsCount) || 0,
      description: description.trim(),
      isActive
    };

    if (editingProgram) {
      if (onUpdateProgram) onUpdateProgram(programData);
    } else {
      if (onCreateProgram) onCreateProgram(programData);
    }

    setShowModal(false);
  };

  const handleDelete = (prg: ProgramMaster) => {
    setDeleteTarget(prg);
  };

  // Stats
  const totalPrograms = safePrograms.length;
  const regularCount = safePrograms.filter(p => p.category === 'regular').length;
  const packageCount = safePrograms.filter(p => p.category === 'paket').length;
  const privateCount = safePrograms.filter(p => p.category === 'private').length;

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Master Data Program Kursus & Pricing (CRUD)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola program belajar, tingkatan jenjang, dan skema tarif (Regular Bulanan, Paket Pertemuan, & Private Per Jam).
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Program Baru</span>
        </button>
      </div>

      {/* Stats Quick Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Total Program</div>
            <div className="text-lg font-black text-slate-900">{totalPrograms}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Regular Bulanan</div>
            <div className="text-lg font-black text-emerald-700">{regularCount}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Paket Pertemuan</div>
            <div className="text-lg font-black text-purple-700">{packageCount}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Kelas Private</div>
            <div className="text-lg font-black text-amber-700">{privateCount}</div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari program atau kode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="p-2 border border-slate-200 rounded-xl text-xs bg-slate-50 font-medium text-slate-700 focus:outline-none"
          >
            <option value="all">Semua Kategori</option>
            <option value="regular">Regular</option>
            <option value="paket">Paket</option>
            <option value="private">Private</option>
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="p-2 border border-slate-200 rounded-xl text-xs bg-slate-50 font-medium text-slate-700 focus:outline-none"
          >
            <option value="all">Semua Jenjang</option>
            <option value="TK">TK</option>
            <option value="SD">SD</option>
            <option value="SMP">SMP</option>
            <option value="SMA">SMA</option>
            <option value="Umum">Umum</option>
          </select>
        </div>
      </div>

      {/* Programs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPrograms.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            <BookOpen className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700 text-sm">Tidak Ada Program Ditemukan</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">Coba sesuaikan kata kunci pencarian atau filter kategori/level.</p>
            <button
              onClick={openCreateModal}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Program Baru</span>
            </button>
          </div>
        ) : (
          filteredPrograms.map(prg => (
            <div key={prg.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-100">
                    {prg.code}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                      prg.category === 'regular' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                      prg.category === 'paket' ? 'bg-purple-50 text-purple-800 border border-purple-200' :
                      'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {prg.category}
                    </span>
                    <span className="text-[10px] uppercase font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                      {prg.level}
                    </span>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-sm leading-snug">{prg.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{prg.description || 'Tidak ada deskripsi khusus.'}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Tarif Master FMS:</span>
                  <span className="font-extrabold text-blue-700 text-sm">
                    {prg.category === 'regular' && `Rp ${(prg.monthlyFee || 0).toLocaleString('id-ID')} / Bln`}
                    {prg.category === 'paket' && `Rp ${(prg.packageFee || 0).toLocaleString('id-ID')} / Paket`}
                    {prg.category === 'private' && `Rp ${(prg.privateHourlyFee || 0).toLocaleString('id-ID')} / Jam`}
                  </span>
                </div>

                {prg.sessionsCount ? (
                  <div className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Estimasi Pertemuan:</span>
                    <span className="font-semibold text-slate-700">{prg.sessionsCount} Sesi / Bulan</span>
                  </div>
                ) : null}

                {/* Actions */}
                <div className="flex items-center justify-between pt-1">
                  <span className={`text-[10px] font-bold inline-flex items-center gap-1 ${prg.isActive !== false ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {prg.isActive !== false ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {prg.isActive !== false ? 'Program Aktif' : 'Non-Aktif'}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(prg)}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                      title="Edit Program"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {onDeleteProgram && (
                      <button
                        onClick={() => handleDelete(prg)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Program"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Form Tambah / Edit Program */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-400" />
                {editingProgram ? 'Edit Master Program Kursus' : 'Tambah Master Program Baru'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kode Program *</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Contoh: PRG-REG-SD"
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jenjang Pendidikan *</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as AcademicLevel)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="TK">TK</option>
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA">SMA</option>
                    <option value="Umum">Umum</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Program *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Bimbingan Belajar Regular SD (Kelas 1-6)"
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kategori Program *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProgramCategory)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="regular">Regular (Bulanan)</option>
                    <option value="paket">Paket (Pertemuan/Modul)</option>
                    <option value="private">Private (Per Jam)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status Program</label>
                  <select
                    value={isActive ? 'active' : 'inactive'}
                    onChange={(e) => setIsActive(e.target.value === 'active')}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="active">Aktif (Bisa Dipilih)</option>
                    <option value="inactive">Non-Aktif (Diarsipkan)</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Pricing Inputs */}
              {category === 'regular' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Biaya SPP Bulanan (Rp) *</label>
                  <input
                    type="number"
                    value={monthlyFee}
                    onChange={(e) => setMonthlyFee(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-bold text-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
              )}

              {category === 'paket' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Biaya Total Paket (Rp) *</label>
                    <input
                      type="number"
                      value={packageFee}
                      onChange={(e) => setPackageFee(Number(e.target.value))}
                      className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-bold text-purple-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Jumlah Pertemuan *</label>
                    <input
                      type="number"
                      value={sessionsCount}
                      onChange={(e) => setSessionsCount(Number(e.target.value))}
                      className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {category === 'private' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tarif Private per Jam (Rp) *</label>
                  <input
                    type="number"
                    value={privateHourlyFee}
                    onChange={(e) => setPrivateHourlyFee(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-bold text-amber-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi / Keterangan Program</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Fasilitas modul, target kurikulum, jadwal, dll."
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {editingProgram ? 'Simpan Perubahan' : 'Tambah Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Master Program"
        message={`Apakah Anda yakin ingin menghapus program "${deleteTarget?.name}" (Kode: ${deleteTarget?.code})?`}
        confirmLabel="Ya, Hapus Program"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && onDeleteProgram) {
            onDeleteProgram(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

    </div>
  );
};
