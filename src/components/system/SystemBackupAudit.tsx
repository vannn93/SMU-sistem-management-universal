import React, { useState } from 'react';
import { AuditLog } from '../../types';
import { exportDatabaseTemplateToExcel } from '../../lib/exportUtils';
import { ShieldAlert, Download, CheckCircle2, History, Trash2, RotateCcw, AlertTriangle, Cloud, Database } from 'lucide-react';

interface SystemBackupAuditProps {
  logs: AuditLog[];
  onResetAuditLogs?: () => void;
  onFactoryResetDatabase?: () => void;
  onLoadDemoData?: () => void;
}

export const SystemBackupAudit: React.FC<SystemBackupAuditProps> = ({ 
  logs,
  onResetAuditLogs,
  onFactoryResetDatabase,
  onLoadDemoData
}) => {
  const [backupTriggered, setBackupTriggered] = useState(false);

  const handleTriggerBackup = () => {
    setBackupTriggered(true);
    exportDatabaseTemplateToExcel();
    setTimeout(() => setBackupTriggered(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-indigo-600" />
            Audit Trail & Status Cloud Firestore Database
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manajemen keamanan data, audit trail kepatuhan, dan backup ekspor spreadsheet.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTriggerBackup}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{backupTriggered ? 'Exporting...' : 'Export Excel Backup (.xlsx)'}</span>
          </button>
        </div>
      </div>

      <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-indigo-900 font-medium">
          <Cloud className="w-4 h-4 text-indigo-600" />
          Status Database Cloud: 100% Terhubung secara Realtime ke Cloud Firestore.
        </div>
        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-lg border border-emerald-300">
          ONLINE & SYNCHRONIZED
        </span>
      </div>

      {/* Control Panel: Reset Log, Empty Database & Load Demo Data */}
      <div className="p-5 bg-slate-900 rounded-2xl text-white space-y-3 border border-slate-800 shadow-md">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-sm text-slate-100">Pemeliharaan & Pengosongan Database Sistem</h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
          Gunakan tombol di bawah untuk mengosongkan seluruh data siswa, tagihan, kas, dan aset agar sistem bersih untuk input data asli, atau muat data sampel untuk pengujian.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {onFactoryResetDatabase && (
            <button
              onClick={onFactoryResetDatabase}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Kosongkan Seluruh Data Sistem
            </button>
          )}

          {onLoadDemoData && (
            <button
              onClick={onLoadDemoData}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Database className="w-4 h-4" /> Muat Data Contoh (Demo)
            </button>
          )}

          {onResetAuditLogs && (
            <button
              onClick={onResetAuditLogs}
              className="px-4 py-2 bg-slate-800 hover:bg-amber-600 text-amber-200 hover:text-white font-semibold text-xs rounded-xl border border-slate-700 hover:border-amber-500 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-4 h-4" /> Reset Audit Log
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600" />
            Rekam Jejak Aktivitas Terbaru (Audit Logs)
          </h3>
          {onResetAuditLogs && (
            <button
              onClick={onResetAuditLogs}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Hapus Semua Log
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Waktu</th>
                <th className="py-2.5 px-3">User & Peran</th>
                <th className="py-2.5 px-3">Modul</th>
                <th className="py-2.5 px-3">Aktivitas</th>
                <th className="py-2.5 px-3">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log, idx) => (
                <tr key={`${log.id || 'log'}-${idx}`} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-500">{log.timestamp}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{log.userName}</td>
                  <td className="py-3 px-3 font-bold text-blue-600">{log.module}</td>
                  <td className="py-3 px-3 font-mono text-slate-800 font-semibold">{log.action}</td>
                  <td className="py-3 px-3 text-slate-600">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
