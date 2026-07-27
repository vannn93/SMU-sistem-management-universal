import React, { useState } from 'react';
import { Student, ProgramMaster } from '../../types';
import { BookOpenCheck, Search, Plus, Edit2, Trash2, Users } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

interface StudentManagerProps {
  students: Student[];
  programs: ProgramMaster[];
  onAddStudent: (newStd: Student) => void;
  onUpdateStudent?: (updatedStd: Student) => void;
  onDeleteStudent?: (id: string) => void;
}

export const StudentManager: React.FC<StudentManagerProps> = ({
  students = [],
  programs = [],
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const [studentIdNumber, setStudentIdNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [level, setLevel] = useState<any>('SD');
  const [programId, setProgramId] = useState(programs[0]?.id || '');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [status, setStatus] = useState<any>('active');

  const safeStudents = Array.isArray(students) ? students : [];
  const safePrograms = Array.isArray(programs) ? programs : [];

  const filtered = safeStudents.filter(s => 
    (s.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.studentIdNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.parentName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openCreateModal = () => {
    setEditingStudent(null);
    setStudentIdNumber(`2026010${Math.floor(10 + Math.random() * 90)}`);
    setFullName('');
    setLevel('SD');
    setProgramId(safePrograms[0]?.id || '');
    setParentName('');
    setParentPhone('');
    setParentEmail('');
    setStatus('active');
    setShowModal(true);
  };

  const openEditModal = (std: Student) => {
    setEditingStudent(std);
    setStudentIdNumber(std.studentIdNumber);
    setFullName(std.fullName);
    setLevel(std.level || 'SD');
    setProgramId(std.programId || safePrograms[0]?.id || '');
    setParentName(std.parentName || '');
    setParentPhone(std.parentPhone || '');
    setParentEmail(std.parentEmail || '');
    setStatus(std.status || 'active');
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !parentName) return;

    const selectedProgram = safePrograms.find(p => p.id === programId) || safePrograms[0];

    if (editingStudent) {
      const updated: Student = {
        ...editingStudent,
        studentIdNumber: studentIdNumber || editingStudent.studentIdNumber,
        fullName: fullName.trim(),
        level,
        programId: selectedProgram ? selectedProgram.id : editingStudent.programId,
        programName: selectedProgram ? selectedProgram.name : editingStudent.programName,
        parentName: parentName.trim(),
        parentPhone: parentPhone.trim() || editingStudent.parentPhone,
        parentEmail: parentEmail.trim() || editingStudent.parentEmail,
        status
      };
      if (onUpdateStudent) {
        onUpdateStudent(updated);
      }
    } else {
      const newStd: Student = {
        id: `std-${Date.now()}`,
        studentIdNumber: studentIdNumber || `2026010${Math.floor(10 + Math.random() * 90)}`,
        fullName: fullName.trim(),
        level,
        programId: selectedProgram ? selectedProgram.id : 'prg-1',
        programName: selectedProgram ? selectedProgram.name : 'Bimbingan Belajar Regular SD (Kelas 1-6)',
        branch: 'Kantor Pusat - Jakarta',
        parentName: parentName.trim(),
        parentPhone: parentPhone.trim() || '081234567890',
        parentEmail: parentEmail.trim() || `${parentName.trim().toLowerCase().replace(/\s+/g, '')}@gmail.com`,
        status,
        enrollmentDate: new Date().toISOString().split('T')[0],
        hasBypassWaiver: false
      };
      onAddStudent(newStd);
    }

    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-blue-600" />
            AMS: Database Siswa & Nomor Induk Siswa (NIS)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manajemen pendaftaran siswa baru, penempatan jenjang program, serta kontak wali murid.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Registrasi Siswa Baru</span>
        </button>
      </div>

      {/* Table Container */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari NIS, nama siswa, atau orang tua..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
              <tr>
                <th className="py-2.5 px-3">NIS</th>
                <th className="py-2.5 px-3">Nama Lengkap Siswa</th>
                <th className="py-2.5 px-3">Jenjang</th>
                <th className="py-2.5 px-3">Program Latihan</th>
                <th className="py-2.5 px-3">Wali Murid & Kontak</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-700 text-sm">Belum Ada Data Siswa Terdaftar</p>
                    <p className="text-xs text-slate-500 mt-1 mb-4">
                      {searchTerm ? 'Tidak ditemukan siswa yang cocok dengan kata kunci pencarian.' : 'Silakan klik tombol di bawah untuk mendaftarkan siswa baru.'}
                    </p>
                    <button
                      onClick={openCreateModal}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Registrasi Siswa Baru</span>
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map(std => (
                  <tr key={std.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{std.studentIdNumber || '-'}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">{std.fullName}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800">
                        {std.level || 'SD'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{std.programName || 'Program Reguler'}</td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-800">{std.parentName || '-'}</div>
                      <div className="text-[11px] text-slate-500">{std.parentPhone || '-'}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        std.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {(std.status || 'active').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right space-x-1">
                      <button
                        onClick={() => openEditModal(std)}
                        className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors cursor-pointer"
                        title="Edit Siswa"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {onDeleteStudent && (
                        <button
                          onClick={() => setDeleteTarget(std)}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Siswa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Student */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              {editingStudent ? 'Edit Data Siswa' : 'Registrasi Siswa Baru (AMS)'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nomor Induk Siswa (NIS)</label>
                <input
                  type="text"
                  placeholder="Nomor Induk Siswa"
                  value={studentIdNumber}
                  onChange={(e) => setStudentIdNumber(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Lengkap Siswa</label>
                <input
                  type="text"
                  placeholder="Contoh: Muhammad Ali..."
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Jenjang Tingkat</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="TK">TK / Paud</option>
                    <option value="SD">SD (Kelas 1-6)</option>
                    <option value="SMP">SMP (Kelas 7-9)</option>
                    <option value="SMA">SMA (Kelas 10-12)</option>
                    <option value="Umum">Umum / Paket</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Pilih Program</label>
                  <select
                    value={programId}
                    onChange={(e) => setProgramId(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {safePrograms.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Orang Tua / Wali</label>
                <input
                  type="text"
                  placeholder="Contoh: Hendra Fauzi"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">No WA Wali Murid</label>
                  <input
                    type="text"
                    placeholder="0812xxxxxxxx"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Status Siswa</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="active">AKTIF</option>
                    <option value="inactive">NON-AKTIF</option>
                    <option value="graduated">LULUS</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg cursor-pointer"
                >
                  {editingStudent ? 'Simpan Perubahan' : 'Daftarkan Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Data Siswa"
        message={`Apakah Anda yakin ingin menghapus data siswa "${deleteTarget?.fullName}" (${deleteTarget?.studentIdNumber}) dari sistem AMS?`}
        confirmLabel="Ya, Hapus Siswa"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && onDeleteStudent) {
            onDeleteStudent(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

    </div>
  );
};

