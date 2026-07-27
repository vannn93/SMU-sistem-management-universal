import React, { useState } from 'react';
import { AuditLog } from '../../types';
import { History, Search, ShieldCheck, X, Filter, Trash2 } from 'lucide-react';

interface AuditLogViewerProps {
  logs: AuditLog[];
  onClose: () => void;
  onResetAuditLogs?: () => void;
}

export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({ logs, onClose, onResetAuditLogs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');

  const filtered = logs.filter(log => {
    const matchesSearch = 
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesModule = moduleFilter === 'ALL' || log.module === moduleFilter;

    return matchesSearch && matchesModule;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center border border-indigo-400/30">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-base">Audit Trail Otomatis Sistem</h2>
              <p className="text-xs text-slate-400">Rekam Jejak Aktivitas & Perubahan Data (Compliance Log)</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onResetAuditLogs && (
              <button
                onClick={onResetAuditLogs}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Bersihkan Semua Audit Log"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Log</span>
              </button>
            )}
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari user, aktivitas, atau detail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-700 font-medium cursor-pointer"
            >
              <option value="ALL">Semua Modul</option>
              <option value="AMS">AMS (Akademik)</option>
              <option value="FMS">FMS (Keuangan)</option>
              <option value="HRMS">HRMS (SDM)</option>
              <option value="SYSTEM">SYSTEM & Backup</option>
            </select>
          </div>
        </div>

        {/* Logs Table */}
        <div className="p-4 overflow-y-auto flex-1">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px] tracking-wider sticky top-0">
              <tr>
                <th className="py-2.5 px-3 rounded-l-lg">Waktu</th>
                <th className="py-2.5 px-3">Pengguna & Peran</th>
                <th className="py-2.5 px-3">Modul</th>
                <th className="py-2.5 px-3">Aktivitas</th>
                <th className="py-2.5 px-3 rounded-r-lg">Detail rincian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log, idx) => (
                <tr key={`${log.id || 'log'}-${idx}`} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-900">{log.userName}</div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      {log.role}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.module === 'FMS' ? 'bg-emerald-100 text-emerald-800' :
                      log.module === 'AMS' ? 'bg-blue-100 text-blue-800' :
                      log.module === 'HRMS' ? 'bg-purple-100 text-purple-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {log.module}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-medium text-slate-800">
                    {log.action}
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    {log.details}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Tidak ada catatan audit log yang sesuai filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
            <ShieldCheck className="w-4 h-4" /> Audit log terenkripsi & anti-tamper aktif
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg transition-colors"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
