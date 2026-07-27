import React from 'react';
import { Student, ProgramMaster, ReportCard } from '../../types';
import { 
  BookOpenCheck, 
  GraduationCap, 
  Lock, 
  Unlock, 
  Users, 
  Plus, 
  CheckCircle2, 
  ShieldAlert 
} from 'lucide-react';

interface AdminAkademikDashboardProps {
  students: Student[];
  programs: ProgramMaster[];
  onToggleWaiver: (studentId: string) => void;
  onNavigateToTab: (tab: any) => void;
}

export const AdminAkademikDashboard: React.FC<AdminAkademikDashboardProps> = ({
  students,
  programs,
  onToggleWaiver,
  onNavigateToTab
}) => {
  const activeStudents = students.filter(s => s.status === 'active');

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 text-xs font-semibold mb-1">
            <BookOpenCheck className="w-3.5 h-3.5" /> Academic Management System (AMS)
          </div>
          <h2 className="text-xl font-bold text-slate-900">Dashboard Admin Akademik</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola data siswa, pendaftaran NIS, jadwal kelas, evaluasi nilai, serta penguncian rapor berdasarkan status pembayaran FMS.
          </p>
        </div>

        <button
          onClick={() => onNavigateToTab('academic_students')}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Siswa Baru</span>
        </button>
      </div>

      {/* Program Enrollment Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {programs.map(prg => {
          const count = students.filter(s => s.programId === prg.id).length;
          return (
            <div key={prg.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold uppercase text-slate-400">{prg.category} • {prg.level}</span>
              <h4 className="font-bold text-slate-900 text-xs mt-0.5 truncate">{prg.name}</h4>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-blue-600">{count} Siswa</span>
                <span className="text-[11px] text-slate-500">
                  {prg.category === 'regular' ? `Rp ${(prg.monthlyFee/1000).toFixed(0)}k/bln` : `Rp ${(prg.packageFee/1000).toFixed(0)}k/paket`}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inter-Module Integration Card: Financial Lock vs Academic Waiver */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              Integrasi AMS & FMS: Penguncian Rapor / Sertifikat & Dispensasi (Waiver)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Status pembayaran SPP di modul FMS secara otomatis mengunci akses Rapor digital siswa. Admin Akademik / Direktur dapat menerbitkan Waiver sementara.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
              <tr>
                <th className="py-2.5 px-3">NIS</th>
                <th className="py-2.5 px-3">Nama Siswa</th>
                <th className="py-2.5 px-3">Program</th>
                <th className="py-2.5 px-3">Status Rapor Digital</th>
                <th className="py-2.5 px-3">Status Waiver Admin</th>
                <th className="py-2.5 px-3 text-right">Kontrol Waiver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map(std => (
                <tr key={std.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-mono text-slate-700">{std.studentIdNumber}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{std.fullName}</td>
                  <td className="py-3 px-3 text-slate-600">{std.programName}</td>
                  <td className="py-3 px-3">
                    {std.hasBypassWaiver ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                        <Unlock className="w-3 h-3 text-emerald-600" /> Terbuka (Via Waiver)
                      </span>
                    ) : std.id === 'std-003' || std.id === 'std-002' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-800">
                        <Lock className="w-3 h-3 text-rose-600" /> Terkunci (Ada Tunggakan)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-800">
                        <CheckCircle2 className="w-3 h-3 text-blue-600" /> Terbuka (Lunas)
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-700">
                    {std.hasBypassWaiver ? 'Disetujui Diskon/Dispensasi' : 'Standar Sistem'}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => onToggleWaiver(std.id)}
                      className={`px-3 py-1 rounded-lg font-medium text-[11px] transition-colors ${
                        std.hasBypassWaiver
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                      }`}
                    >
                      {std.hasBypassWaiver ? 'Cabut Waiver' : 'Berikan Waiver Access'}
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
