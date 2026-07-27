import React, { useState } from 'react';
import { syncDataToFirebase, getFirebaseLastSyncedTime } from '../../lib/firebase';
import { exportDatabaseTemplateToExcel } from '../../lib/exportUtils';
import { 
  Database,
  Cloud,
  Download, 
  RefreshCw, 
  X, 
  CheckCircle2, 
  ShieldCheck,
  Zap,
  Server,
  Layers
} from 'lucide-react';

interface CloudDatabaseModalProps {
  onClose: () => void;
  allAppData?: Record<string, any>;
}

export const CloudDatabaseModal: React.FC<CloudDatabaseModalProps> = ({ 
  onClose,
  allAppData 
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const fbLastSynced = getFirebaseLastSyncedTime();

  const handleManualSyncNow = async () => {
    setIsSyncing(true);
    setSyncStatus(null);
    const fbRes = await syncDataToFirebase(allAppData || {});
    setIsSyncing(false);
    setSyncStatus(fbRes.message);
    setTimeout(() => setSyncStatus(null), 5000);
  };

  const collectionsList = [
    { name: 'Sistem Pengguna & Akses (Users)', key: 'users', count: allAppData?.users?.length || 0 },
    { name: 'Data Siswa & Profil (Students)', key: 'students', count: allAppData?.students?.length || 0 },
    { name: 'Program Belajar & Tarif (Programs)', key: 'programs', count: allAppData?.programs?.length || 0 },
    { name: 'Tagihan & SPP (Invoices)', key: 'invoices', count: allAppData?.invoices?.length || 0 },
    { name: 'Pengeluaran Operasional (Expenses)', key: 'expenses', count: allAppData?.expenses?.length || 0 },
    { name: 'Kas Kecil (Petty Cash)', key: 'pettyCash', count: allAppData?.pettyCash?.length || 0 },
    { name: 'Anggaran & Pengajuan (Budgets)', key: 'budgets', count: allAppData?.budgets?.length || 0 },
    { name: 'Pegawai & Tutor (Employees)', key: 'employees', count: allAppData?.employees?.length || 0 },
    { name: 'Honor & Presensi Tutor (Tutor Honors)', key: 'tutorHonors', count: allAppData?.tutorHonors?.length || 0 },
    { name: 'Gaji & Payroll (Payrolls)', key: 'payrolls', count: allAppData?.payrolls?.length || 0 },
    { name: 'Inventaris & Stok (Inventory)', key: 'inventory', count: allAppData?.inventory?.length || 0 },
    { name: 'Log Audit & Aktivitas (Audit Logs)', key: 'auditLogs', count: allAppData?.auditLogs?.length || 0 },
    { name: 'Riwayat Notifikasi WA (WhatsApp Logs)', key: 'whatsAppLogs', count: allAppData?.whatsAppLogs?.length || 0 }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base">Status Cloud Firestore Database</h2>
              <p className="text-xs text-slate-300">Penyimpanan Terpusat & Multi-User Realtime Cloud</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Active Status Banner */}
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-xs">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-indigo-950 text-xs sm:text-sm">
                    Cloud Firestore Status: ONLINE
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-extrabold border border-emerald-300">
                    REALTIME
                  </span>
                </div>
                <p className="text-[11px] text-indigo-800 mt-0.5">
                  {fbLastSynced 
                    ? `Satu-satunya sumber data aktif. Terakhir tersimpan: ${fbLastSynced}`
                    : 'Semua perubahan data tersimpan otomatis di cloud database.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={handleManualSyncNow}
                disabled={isSyncing}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Menyimpan...' : 'Sinkronkan DB Sekarang'}</span>
              </button>
            </div>
          </div>

          {syncStatus && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{syncStatus}</span>
            </div>
          )}

          {/* Database Info Summary */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                Daftar Koleksi Data Aktif (Firestore)
              </h3>
              <span className="text-[11px] font-semibold text-slate-500">
                13 Modul Tersambung
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {collectionsList.map((col) => (
                <div key={col.key} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-slate-700 truncate">{col.name}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold text-[10px] rounded-md shrink-0">
                    {col.count} data
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Offline Backup Option */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                <Server className="w-4 h-4 text-slate-600" />
                Cadangan Lokal / Export Excel (.xlsx)
              </h4>
              <p className="text-[11px] text-slate-500">
                Unduh seluruh data aplikasi ke dalam format file Spreadsheet/Excel 12 Sheet untuk laporan fisik atau arsip.
              </p>
            </div>
            <button
              onClick={exportDatabaseTemplateToExcel}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span>Download Backup Excel</span>
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
