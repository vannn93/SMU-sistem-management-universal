import React from 'react';
import { 
  Building2, 
  GraduationCap, 
  Receipt, 
  Users, 
  MessageSquare, 
  ShieldCheck, 
  ArrowRight, 
  Lock, 
  Sparkles,
  BarChart3,
  Layers,
  ChevronRight,
  Clock,
  School,
  CheckCircle2,
  Globe2,
  Cpu
} from 'lucide-react';

interface LandingPageProps {
  onNavigateToLogin?: () => void;
  onGoToLogin?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToLogin, onGoToLogin }) => {
  const handleLoginClick = onNavigateToLogin || onGoToLogin || (() => {});

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Subtle Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-100/60 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -left-40 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 bg-sky-100/60 rounded-full blur-3xl" />
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/90 border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/20">
              <School className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                SMU
              </span>
              <span className="hidden sm:inline-block ml-2 text-[11px] font-semibold tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full uppercase">
                System Management Universal
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#fitur" className="hover:text-blue-600 transition-colors">Modul Sistem</a>
            <a href="#keunggulan" className="hover:text-blue-600 transition-colors">Keunggulan</a>
            <a href="#akses" className="hover:text-blue-600 transition-colors">Akses Portal</a>
          </nav>

          {/* CTA Login Button */}
          <button
            onClick={handleLoginClick}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Lock className="w-4 h-4" />
            <span>Masuk Portal</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 z-10">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-8 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>SMU — System Management Universal v2.5</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-tight max-w-4xl mx-auto">
            Solusi Manajemen Terpadu <span className="text-blue-600">SMU — System Management Universal</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Platform manajemen universal untuk pengelolaan operasional, keuangan SPP otomatis, akademik, SDM, hingga pemantauan aktivitas lembaga secara aman dan efisien.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleLoginClick}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/25 flex items-center justify-center gap-3 transition-all hover:-translate-y-0.5"
            >
              <span>Login ke System Portal</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <a
              href="#fitur"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-base shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>Jelajahi Modul</span>
            </a>
          </div>

          {/* Secure System Badge */}
          <div className="mt-12 max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-4 text-center shadow-sm">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Sistem Terproteksi dengan Hak Akses Berjenjang</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Gunakan kredensial resmi yang telah didaftarkan oleh Administrator untuk mengakses portal.
            </p>
          </div>
        </section>

        {/* Modules Grid */}
        <section id="fitur" className="py-16 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-xs font-bold text-blue-600 uppercase tracking-widest">Fitur Terintegrasi</h2>
              <p className="mt-2 text-2xl sm:text-4xl font-extrabold text-slate-900">Modul Utama SMU System</p>
              <p className="mt-3 text-slate-600 text-sm sm:text-base">
                Dirancang lengkap untuk memenuhi kebutuhan manajemen operasional & akademik modern.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* AMS Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Academic Management (AMS)</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Database peserta didik, penomoran induk, master program, penilaian, presensi, serta penerbitan Rapor Digital dengan sistem kunci pembayaran.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Database Siswa & NIS</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Rapor Digital & Payment Lock</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Master Tarif & Program</li>
                </ul>
              </div>

              {/* FMS Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                  <Receipt className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Finance Management (FMS)</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Penagihan billing SPP otomatis bulanan, pencatatan pengeluaran operasional, kas kecil, persetujuan anggaran berjenjang, dan laporan keuangan P&L.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Auto Billing SPP Bulanan</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Multi-tier Budget Approval</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Laporan Laba Rugi & Arus Kas</li>
                </ul>
              </div>

              {/* HRMS Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">HRMS & Honorarium</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Presensi mengajar pengajar/tutor, kalkulasi honorarium per jam/sesi, penggajian staf berkala, dan pengelolaan stok modul/inventaris.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Kalkulator Honor Jam Tutor</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Slip Gaji Digital Pegawai</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Stok Inventaris & Modul</li>
                </ul>
              </div>

              {/* WhatsApp Reminders */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">WhatsApp Reminders</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Pengiriman notifikasi tagihan SPP dan informasi penting secara efisien ke WhatsApp wali murid dengan template pesan kustom.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Personalized Message Template</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Status Tracking Logs</li>
                </ul>
              </div>

              {/* Security & Roles */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Hak Akses & User Manager</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Manajemen akun berjenjang dengan pembagian wewenang yang aman untuk Direktur, Manager, Keuangan, Akademik, Tutor, hingga Orang Tua.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Role-based Access Control</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Granular Tab Permissions</li>
                </ul>
              </div>

              {/* Audit Trail */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Audit Trail & Security</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Pencatatan aktivitas sistem terperinci untuk transparansi dan keamanan data transaksi secara real-time.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Comprehensive Audit Log</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-3.5 h-3.5 text-blue-600" /> Database Backup & Restoration</li>
                </ul>
              </div>

            </div>
          </div>
        </section>

        {/* Keunggulan Section */}
        <section id="keunggulan" className="py-16 bg-slate-100/70 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-xs font-bold text-blue-600 uppercase tracking-widest">Keunggulan Sistem</h2>
              <p className="mt-2 text-2xl sm:text-4xl font-extrabold text-slate-900">Mengapa Memilih SMU System?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mx-auto mb-4">
                  <Layers className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">All-in-One Architecture</h4>
                <p className="text-xs text-slate-600 mt-2">Integrasi komprehensif antara akademik, keuangan, dan HR dalam satu pintu terpusat.</p>
              </div>

              <div className="text-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">Otomatisasi Andal</h4>
                <p className="text-xs text-slate-600 mt-2">Billing tagihan bulanan, pengingat pembayaran, dan laporan keuangan yang siap setiap saat.</p>
              </div>

              <div className="text-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">Keamanan Data Utama</h4>
                <p className="text-xs text-slate-600 mt-2">Dukungan enkripsi, enkapsulasi data pengguna, dan perlindungan privasi yang ketat.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Access Role Summary */}
        <section id="akses" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-blue-600 text-white rounded-3xl p-8 lg:p-12 text-center relative overflow-hidden shadow-xl shadow-blue-600/20">
            <h2 className="text-2xl sm:text-3xl font-black">Masuk ke SMU — System Management Universal</h2>
            <p className="mt-3 text-blue-100 text-sm max-w-xl mx-auto">
              Silakan login dengan kredensial yang telah diberikan oleh tim administrator untuk mulai mengelola sistem.
            </p>
            <div className="mt-8 flex justify-center">
              <button
                onClick={handleLoginClick}
                className="px-8 py-3.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-bold text-sm shadow-md flex items-center gap-2 transition-transform hover:scale-105"
              >
                <span>Buka Form Login Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          <p>© 2026 SMU — System Management Universal • Enterprise Management Platform</p>
        </div>
      </footer>
    </div>
  );
};
