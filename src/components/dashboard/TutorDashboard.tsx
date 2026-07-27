import React, { useState } from 'react';
import { TutorHonorRecord, ClassAttendance } from '../../types';
import { 
  Users, 
  Clock, 
  Calculator, 
  CheckCircle2, 
  BookOpen, 
  Calendar,
  Sparkles
} from 'lucide-react';

interface TutorDashboardProps {
  tutorHonor: TutorHonorRecord | undefined;
  onLogAttendance: (hours: number, topic: string) => void;
}

export const TutorDashboard: React.FC<TutorDashboardProps> = ({
  tutorHonor,
  onLogAttendance
}) => {
  const [teachingHoursInput, setTeachingHoursInput] = useState('1.5');
  const [topicInput, setTopicInput] = useState('');
  const [logSuccess, setLogSuccess] = useState(false);

  const handleSubmitLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput) return;
    onLogAttendance(parseFloat(teachingHoursInput), topicInput);
    setTopicInput('');
    setLogSuccess(true);
    setTimeout(() => setLogSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-amber-900 text-white p-6 rounded-2xl shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-semibold mb-1">
              <Users className="w-3.5 h-3.5" /> Portal Pengajar & Tutor
            </div>
            <h2 className="text-xl font-bold">Selamat Datang, Ustadz M. Ridwan, M.Sc</h2>
            <p className="text-xs text-amber-100 mt-0.5">
              Input presensi mengajar harian anda. Setiap kelas yang dicatat otomatis dikalkulasi ke dalam slip honor bulanan anda.
            </p>
          </div>
        </div>
      </div>

      {/* Honor Summary Linked Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Total Sesi Mengajar Bulan Ini</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">
              {tutorHonor ? tutorHonor.totalClassesTaught : 18} Pertemuan
            </span>
            <span className="text-xs text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded">
              {tutorHonor ? tutorHonor.totalHoursTaught : 27} Jam Total
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Rate Honor per Jam</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">
              Rp {tutorHonor ? tutorHonor.ratePerHour.toLocaleString('id-ID') : '85.000'} / Jam
            </span>
            <span className="text-xs text-blue-600 font-medium">+ Transport Rp 20k/kls</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Estimasi Honor Bulan Ini</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-emerald-600">
              Rp {tutorHonor ? tutorHonor.totalHonor.toLocaleString('id-ID') : '2.905.000'}
            </span>
            <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
              {tutorHonor?.status.toUpperCase() || 'APPROVED'}
            </span>
          </div>
        </div>

      </div>

      {/* Daily Class Attendance Logger */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          Input Presensi & Pokok Bahasan Kelas Hari Ini
        </h3>

        <form onSubmit={handleSubmitLog} className="space-y-4 max-w-xl">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Durasi Mengajar (Jam)</label>
              <select
                value={teachingHoursInput}
                onChange={(e) => setTeachingHoursInput(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                <option value="1.0">1.0 Jam (60 Menit)</option>
                <option value="1.5">1.5 Jam (90 Menit)</option>
                <option value="2.0">2.0 Jam (120 Menit)</option>
                <option value="2.5">2.5 Jam (150 Menit)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Pertemuan</label>
              <input
                type="date"
                defaultValue="2026-07-24"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Pokok Bahasan / Topik Pembelajaran</label>
            <textarea
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="Contoh: Latihan Soal Persamaan Kuadrat & Triks Cepat UTBK Matematika..."
              rows={3}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div className="flex items-center justify-between">
            {logSuccess && (
              <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Presensi berhasil tersimpan dan honor bertambah!
              </span>
            )}
            <button
              type="submit"
              className="ml-auto px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              Simpan Presensi Mengajar
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};
