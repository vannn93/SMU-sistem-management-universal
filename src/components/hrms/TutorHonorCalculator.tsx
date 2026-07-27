import React, { useState } from 'react';
import { TutorHonorRecord, Employee, ClassAttendance } from '../../types';
import { Calculator, CheckCircle2, Clock, Plus, Edit2, Trash2, Search, Filter, Calendar, BookOpen, DollarSign, Check, X, FileText, Download } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

interface TutorHonorCalculatorProps {
  tutorHonors: TutorHonorRecord[];
  employees?: Employee[];
  onApproveHonor: (id: string) => void;
  onCreateHonor?: (honor: TutorHonorRecord) => void;
  onUpdateHonor?: (honor: TutorHonorRecord) => void;
  onDeleteHonor?: (id: string) => void;
}

export const TutorHonorCalculator: React.FC<TutorHonorCalculatorProps> = ({
  tutorHonors = [],
  employees = [],
  onApproveHonor,
  onCreateHonor,
  onUpdateHonor,
  onDeleteHonor
}) => {
  const safeHonors = Array.isArray(tutorHonors) ? tutorHonors : [];
  const safeEmployees = Array.isArray(employees) ? employees : [];
  const tutorsList = safeEmployees.filter(e => e.roleType === 'tutor');

  // SubTab: 'honors' | 'attendance_log'
  const [activeTab, setActiveTab] = useState<'honors' | 'attendance_log'>('honors');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Delete Confirmation States
  const [deleteLogTarget, setDeleteLogTarget] = useState<ClassAttendance | null>(null);
  const [deleteHonorTarget, setDeleteHonorTarget] = useState<TutorHonorRecord | null>(null);

  // Attendance Logs State
  const [attendanceLogs, setAttendanceLogs] = useState<ClassAttendance[]>([
    {
      id: 'att-001',
      sessionId: 'ses-101',
      className: 'Kelas 8 SMP Reguler Matematika',
      tutorId: 'emp-004',
      tutorName: 'Dwi Lestari, S.Pd.',
      date: '2026-07-24',
      teachingHours: 2,
      status: 'completed',
      studentsPresentCount: 12,
      topicCovered: 'Persamaan Kuadrat & Fungsi Trigonometri Dasar'
    },
    {
      id: 'att-002',
      sessionId: 'ses-102',
      className: 'Kelas 12 SMA UTBK SNBT Fisika',
      tutorId: 'emp-004',
      tutorName: 'Dwi Lestari, S.Pd.',
      date: '2026-07-22',
      teachingHours: 1.5,
      status: 'completed',
      studentsPresentCount: 15,
      topicCovered: 'Kinematika & Dinamika Rotasi'
    }
  ]);

  // Modal State for Presensi / Log
  const [showLogModal, setShowLogModal] = useState(false);
  const [editingLog, setEditingLog] = useState<ClassAttendance | null>(null);

  const [logTutorId, setLogTutorId] = useState('');
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [logClassName, setLogClassName] = useState('');
  const [logHours, setLogHours] = useState<number>(2);
  const [logStudentsCount, setLogStudentsCount] = useState<number>(10);
  const [logTopic, setLogTopic] = useState('');

  // Modal State for Honor CRUD
  const [showHonorModal, setShowHonorModal] = useState(false);
  const [editingHonor, setEditingHonor] = useState<TutorHonorRecord | null>(null);

  const [honorTutorId, setHonorTutorId] = useState('');
  const [honorPeriodMonth, setHonorPeriodMonth] = useState('Juli 2026');
  const [honorClassesTaught, setHonorClassesTaught] = useState<number>(12);
  const [honorHoursTaught, setHonorHoursTaught] = useState<number>(24);
  const [honorRatePerHour, setHonorRatePerHour] = useState<number>(85000);
  const [honorTransportBonus, setHonorTransportBonus] = useState<number>(200000);
  const [honorIncentiveBonus, setHonorIncentiveBonus] = useState<number>(150000);

  // Live Honor Total Calculation
  const computedBaseHonor = honorHoursTaught * honorRatePerHour;
  const computedTotalHonor = computedBaseHonor + honorTransportBonus + honorIncentiveBonus;

  // --- Presensi Actions ---
  const openCreateLog = () => {
    setEditingLog(null);
    const defaultTutor = tutorsList[0] || safeEmployees[0];
    setLogTutorId(defaultTutor ? defaultTutor.id : 'emp-004');
    setLogDate(new Date().toISOString().split('T')[0]);
    setLogClassName('Kelas 9 SMP Reguler MIPA');
    setLogHours(2);
    setLogStudentsCount(12);
    setLogTopic('');
    setShowLogModal(true);
  };

  const openEditLog = (att: ClassAttendance) => {
    setEditingLog(att);
    setLogTutorId(att.tutorId);
    setLogDate(att.date);
    setLogClassName(att.className);
    setLogHours(att.teachingHours);
    setLogStudentsCount(att.studentsPresentCount);
    setLogTopic(att.topicCovered || '');
    setShowLogModal(true);
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    const tutor = safeEmployees.find(e => e.id === logTutorId);
    const tutorName = tutor ? tutor.fullName : 'Dwi Lestari, S.Pd.';

    const newLog: ClassAttendance = {
      id: editingLog ? editingLog.id : `att-${Date.now()}`,
      sessionId: `ses-${Date.now()}`,
      className: logClassName.trim(),
      tutorId: logTutorId,
      tutorName,
      date: logDate,
      teachingHours: Number(logHours) || 0,
      status: 'completed',
      studentsPresentCount: Number(logStudentsCount) || 0,
      topicCovered: logTopic.trim()
    };

    if (editingLog) {
      setAttendanceLogs(prev => prev.map(l => l.id === editingLog.id ? newLog : l));
    } else {
      setAttendanceLogs(prev => [newLog, ...prev]);

      // Automatically sync and add/update honor record for tutor!
      const existingHonor = safeHonors.find(th => th.tutorId === logTutorId && th.periodMonth === 'Juli 2026');
      const rate = tutor?.hourlyTutorRate || 85000;

      if (existingHonor) {
        const updatedHours = existingHonor.totalHoursTaught + Number(logHours);
        const updatedClasses = existingHonor.totalClassesTaught + 1;
        const updatedBase = updatedHours * rate;
        const updatedTotal = updatedBase + existingHonor.transportBonus + existingHonor.incentiveBonus;

        if (onUpdateHonor) {
          onUpdateHonor({
            ...existingHonor,
            totalHoursTaught: updatedHours,
            totalClassesTaught: updatedClasses,
            baseHonor: updatedBase,
            totalHonor: updatedTotal
          });
        }
      } else {
        const base = Number(logHours) * rate;
        if (onCreateHonor) {
          onCreateHonor({
            id: `th-${Date.now()}`,
            tutorId: logTutorId,
            tutorName,
            periodMonth: 'Juli 2026',
            totalClassesTaught: 1,
            totalHoursTaught: Number(logHours),
            ratePerHour: rate,
            baseHonor: base,
            transportBonus: 50000,
            incentiveBonus: 25000,
            totalHonor: base + 50000 + 25000,
            status: 'calculated'
          });
        }
      }
    }

    setShowLogModal(false);
  };

  const handleDeleteLog = (log: ClassAttendance) => {
    setDeleteLogTarget(log);
  };

  // --- Honor Record Actions ---
  const openCreateHonor = () => {
    setEditingHonor(null);
    const defaultTutor = tutorsList[0] || safeEmployees[0];
    setHonorTutorId(defaultTutor ? defaultTutor.id : 'emp-004');
    setHonorPeriodMonth('Juli 2026');
    setHonorClassesTaught(12);
    setHonorHoursTaught(24);
    setHonorRatePerHour(defaultTutor?.hourlyTutorRate || 85000);
    setHonorTransportBonus(200000);
    setHonorIncentiveBonus(150000);
    setShowHonorModal(true);
  };

  const openEditHonor = (th: TutorHonorRecord) => {
    setEditingHonor(th);
    setHonorTutorId(th.tutorId);
    setHonorPeriodMonth(th.periodMonth);
    setHonorClassesTaught(th.totalClassesTaught);
    setHonorHoursTaught(th.totalHoursTaught);
    setHonorRatePerHour(th.ratePerHour);
    setHonorTransportBonus(th.transportBonus);
    setHonorIncentiveBonus(th.incentiveBonus);
    setShowHonorModal(true);
  };

  const handleSaveHonor = (e: React.FormEvent) => {
    e.preventDefault();
    const tutor = safeEmployees.find(e => e.id === honorTutorId);
    const tutorName = tutor ? tutor.fullName : (editingHonor?.tutorName || 'Tutor');

    const honorData: TutorHonorRecord = {
      id: editingHonor ? editingHonor.id : `th-${Date.now()}`,
      tutorId: honorTutorId,
      tutorName,
      periodMonth: honorPeriodMonth,
      totalClassesTaught: Number(honorClassesTaught) || 0,
      totalHoursTaught: Number(honorHoursTaught) || 0,
      ratePerHour: Number(honorRatePerHour) || 0,
      baseHonor: computedBaseHonor,
      transportBonus: Number(honorTransportBonus) || 0,
      incentiveBonus: Number(honorIncentiveBonus) || 0,
      totalHonor: computedTotalHonor,
      status: editingHonor ? editingHonor.status : 'calculated'
    };

    if (editingHonor) {
      if (onUpdateHonor) onUpdateHonor(honorData);
    } else {
      if (onCreateHonor) onCreateHonor(honorData);
    }

    setShowHonorModal(false);
  };

  const handleDeleteHonorRecord = (th: TutorHonorRecord) => {
    setDeleteHonorTarget(th);
  };

  const filteredHonors = safeHonors.filter(th =>
    (th.tutorName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (th.periodMonth || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLogs = attendanceLogs.filter(l =>
    (l.tutorName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.className || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.topicCovered || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-blue-600" />
            HRMS: Presensi Mengajar & Kalkulasi Honor Tutor (CRUD)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Input jam mengajar tutor, kalkulasi otomatis berbasis durasi & rate per jam, serta bonus transport & insentif evaluasi.
          </p>
        </div>

        {/* SubTab Toggle */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start md:self-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('honors')}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'honors'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Rekapitulasi Honor Tutor</span>
          </button>
          <button
            onClick={() => setActiveTab('attendance_log')}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'attendance_log'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Log Presensi Mengajar ({attendanceLogs.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: REKAPITULASI HONOR TUTOR */}
      {activeTab === 'honors' && (
        <div className="space-y-4">
          
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari tutor atau periode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <button
              onClick={openCreateHonor}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Rekap Honor Baru</span>
            </button>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Nama Tutor</th>
                  <th className="py-2.5 px-3">Periode Bulan</th>
                  <th className="py-2.5 px-3">Sesi & Total Jam</th>
                  <th className="py-2.5 px-3">Rate / Jam</th>
                  <th className="py-2.5 px-3">Transport & Insentif</th>
                  <th className="py-2.5 px-3">Total Honor Net</th>
                  <th className="py-2.5 px-3">Status Verifikasi</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHonors.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <Calculator className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700 text-sm">Belum Ada Rekap Honor Tutor</p>
                      <p className="text-xs text-slate-500 mt-1 mb-4">Input log mengajar atau tambahkan rekap honor tutor secara manual.</p>
                      <button
                        onClick={openCreateHonor}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Rekap Honor Baru</span>
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredHonors.map(th => (
                    <tr key={th.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-bold text-slate-900">{th.tutorName}</td>
                      <td className="py-3 px-3 text-blue-600 font-semibold">{th.periodMonth}</td>
                      <td className="py-3 px-3 font-medium text-slate-900">
                        {th.totalClassesTaught} Pertemuan ({th.totalHoursTaught} Jam)
                      </td>
                      <td className="py-3 px-3 text-slate-600">Rp {(th.ratePerHour || 0).toLocaleString('id-ID')}</td>
                      <td className="py-3 px-3 text-emerald-600 font-medium">
                        + Rp {((th.transportBonus || 0) + (th.incentiveBonus || 0)).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-3 font-extrabold text-blue-700 text-sm">
                        Rp {(th.totalHonor || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          th.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {th.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          {th.status === 'calculated' && (
                            <button
                              onClick={() => onApproveHonor(th.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Setujui
                            </button>
                          )}

                          <button
                            onClick={() => openEditHonor(th)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                            title="Edit Honor"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {onDeleteHonor && (
                            <button
                              onClick={() => handleDeleteHonorRecord(th)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Record Honor"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 2: LOG PRESENSI MENGAJAR */}
      {activeTab === 'attendance_log' && (
        <div className="space-y-4">
          
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari nama tutor, kelas, atau materi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <button
              onClick={openCreateLog}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Input Log Mengajar Baru</span>
            </button>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Tanggal Sesi</th>
                  <th className="py-2.5 px-3">Nama Tutor</th>
                  <th className="py-2.5 px-3">Mata Pelajaran / Kelas</th>
                  <th className="py-2.5 px-3">Durasi Mengajar</th>
                  <th className="py-2.5 px-3">Siswa Hadir</th>
                  <th className="py-2.5 px-3">Materi Pokok Bahasan</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <Clock className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700 text-sm">Belum Ada Presensi Mengajar</p>
                      <p className="text-xs text-slate-500 mt-1 mb-4">Silakan catat sesi mengajar tutor terbaru.</p>
                      <button
                        onClick={openCreateLog}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Input Log Mengajar Baru</span>
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map(l => (
                    <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-800">{l.date}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{l.tutorName}</td>
                      <td className="py-3 px-3 text-blue-700 font-semibold">{l.className}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded font-bold bg-blue-50 text-blue-800">
                          {l.teachingHours} Jam
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700">{l.studentsPresentCount} Siswa</td>
                      <td className="py-3 px-3 text-slate-600 max-w-xs truncate">{l.topicCovered || '-'}</td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => openEditLog(l)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                            title="Edit Presensi"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteLog(l)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Presensi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* MODAL 1: INPUT PRESENSI MENGAJAR */}
      {showLogModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" />
                {editingLog ? 'Edit Presensi Mengajar' : 'Catat Presensi Mengajar Tutor'}
              </h3>
              <button onClick={() => setShowLogModal(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLog} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pilih Tutor *</label>
                  <select
                    value={logTutorId}
                    onChange={(e) => setLogTutorId(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  >
                    {safeEmployees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.fullName} ({emp.position})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Sesi *</label>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Kelas / Mata Pelajaran *</label>
                <input
                  type="text"
                  value={logClassName}
                  onChange={(e) => setLogClassName(e.target.value)}
                  placeholder="Contoh: Kelas 8 SMP Reguler MIPA"
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Durasi Jam Mengajar *</label>
                  <input
                    type="number"
                    step="0.5"
                    value={logHours}
                    onChange={(e) => setLogHours(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-blue-700 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jumlah Siswa Hadir</label>
                  <input
                    type="number"
                    value={logStudentsCount}
                    onChange={(e) => setLogStudentsCount(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Pokok Bahasan / Materi</label>
                <textarea
                  rows={2}
                  value={logTopic}
                  onChange={(e) => setLogTopic(e.target.value)}
                  placeholder="Materi yang disampaikan, tugas, dll."
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {editingLog ? 'Simpan Log' : 'Tambah Presensi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT REKAP HONOR TUTOR */}
      {showHonorModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                {editingHonor ? 'Edit Rekap Honor Tutor' : 'Tambah Rekap Honor Tutor Baru'}
              </h3>
              <button onClick={() => setShowHonorModal(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveHonor} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pilih Tutor *</label>
                  <select
                    value={honorTutorId}
                    onChange={(e) => {
                      setHonorTutorId(e.target.value);
                      const t = safeEmployees.find(emp => emp.id === e.target.value);
                      if (t?.hourlyTutorRate) setHonorRatePerHour(t.hourlyTutorRate);
                    }}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  >
                    {safeEmployees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.fullName} ({emp.position})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Periode Bulan *</label>
                  <input
                    type="text"
                    value={honorPeriodMonth}
                    onChange={(e) => setHonorPeriodMonth(e.target.value)}
                    placeholder="Juli 2026"
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Pertemuan</label>
                  <input
                    type="number"
                    value={honorClassesTaught}
                    onChange={(e) => setHonorClassesTaught(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Jam Mengajar</label>
                  <input
                    type="number"
                    value={honorHoursTaught}
                    onChange={(e) => setHonorHoursTaught(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs font-bold text-blue-700"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rate / Jam (Rp)</label>
                  <input
                    type="number"
                    value={honorRatePerHour}
                    onChange={(e) => setHonorRatePerHour(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tunjangan Transport (Rp)</label>
                  <input
                    type="number"
                    value={honorTransportBonus}
                    onChange={(e) => setHonorTransportBonus(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-bold text-emerald-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Insentif Evaluasi (Rp)</label>
                  <input
                    type="number"
                    value={honorIncentiveBonus}
                    onChange={(e) => setHonorIncentiveBonus(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-bold text-emerald-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Total Summary */}
              <div className="bg-slate-900 text-white p-3.5 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Honor Diterima</div>
                  <div className="text-xs text-slate-300">Base Honor + Transport + Insentif</div>
                </div>
                <div className="text-lg font-black text-emerald-400">
                  Rp {computedTotalHonor.toLocaleString('id-ID')}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowHonorModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {editingHonor ? 'Simpan Perubahan' : 'Simpan Rekap Honor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Attendance Log Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteLogTarget)}
        title="Hapus Presensi Mengajar"
        message={`Apakah Anda yakin ingin menghapus log presensi mengajar tutor ${deleteLogTarget?.tutorName} (${deleteLogTarget?.className}, Tanggal: ${deleteLogTarget?.date})?`}
        confirmLabel="Ya, Hapus Presensi"
        onCancel={() => setDeleteLogTarget(null)}
        onConfirm={() => {
          if (deleteLogTarget) {
            setAttendanceLogs(prev => prev.filter(l => l.id !== deleteLogTarget.id));
          }
          setDeleteLogTarget(null);
        }}
      />

      {/* Confirm Delete Honor Record Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteHonorTarget)}
        title="Hapus Catatan Kalkulasi Honor"
        message={`Apakah Anda yakin ingin menghapus catatan kalkulasi honor untuk ${deleteHonorTarget?.tutorName} (Periode: ${deleteHonorTarget?.periodMonth}) sebesar Rp ${(deleteHonorTarget?.totalHonor || 0).toLocaleString('id-ID')}?`}
        confirmLabel="Ya, Hapus Record Honor"
        onCancel={() => setDeleteHonorTarget(null)}
        onConfirm={() => {
          if (deleteHonorTarget && onDeleteHonor) {
            onDeleteHonor(deleteHonorTarget.id);
          }
          setDeleteHonorTarget(null);
        }}
      />

    </div>
  );
};
