import React, { useState } from 'react';
import { Invoice, Student, StudentGrade, ReportCard } from '../../types';
import { generateInvoicePDF, generateReportCardPDF } from '../../lib/exportUtils';
import { 
  Receipt, 
  GraduationCap, 
  CreditCard, 
  QrCode, 
  Download, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  AlertCircle,
  Building,
  Sparkles
} from 'lucide-react';

interface OrangTuaDashboardProps {
  invoices: Invoice[];
  student: Student;
  grades: StudentGrade[];
  onPayInvoice: (invoiceId: string, method: any) => void;
}

export const OrangTuaDashboard: React.FC<OrangTuaDashboardProps> = ({
  invoices,
  student,
  grades,
  onPayInvoice
}) => {
  const [selectedPaymentModalInvoice, setSelectedPaymentModalInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'qris' | 'virtual_account' | 'transfer'>('qris');
  const [paymentDoneMsg, setPaymentDoneMsg] = useState(false);

  const studentInvoices = invoices.filter(i => i.studentId === student.id || i.studentName.toLowerCase().includes(student.fullName.toLowerCase()));
  
  const isReportLocked = studentInvoices.some(i => (i.status === 'unpaid' || i.status === 'overdue')) && !student.hasBypassWaiver;

  const mockReportCard: ReportCard = {
    id: 'rc-001',
    studentId: student.id,
    studentName: student.fullName,
    programName: student.programName,
    semester: 'Semester 1',
    academicYear: '2025/2026',
    issuedDate: '2026-07-20',
    grades: grades,
    overallGPA: 88.5,
    isLockedDueToPayment: isReportLocked
  };

  const handleExecutePayment = () => {
    if (!selectedPaymentModalInvoice) return;
    onPayInvoice(selectedPaymentModalInvoice.id, paymentMethod);
    setPaymentDoneMsg(true);
    setTimeout(() => {
      setPaymentDoneMsg(false);
      setSelectedPaymentModalInvoice(null);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Student Profile Card Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 font-bold text-xl flex items-center justify-center border border-purple-200 shadow-sm">
            {student.fullName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{student.fullName}</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold border border-purple-200">
                NIS: {student.studentIdNumber}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Program: <strong className="text-slate-800">{student.programName}</strong> • {student.branch}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Wali Murid: {student.parentName} ({student.parentPhone})
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-500 block">Status Akademik</span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mt-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> SISWA AKTIF
          </span>
        </div>
      </div>

      {/* Grid: Billing Section & Report Card Access */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Active Invoices List */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Receipt className="w-4 h-4 text-purple-600" />
              Tagihan SPP & Biaya Pendidikan Active
            </h3>
            <span className="text-xs font-medium text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
              FMS Gateway
            </span>
          </div>

          <div className="space-y-3">
            {studentInvoices.map(inv => (
              <div key={inv.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-mono text-xs font-bold text-slate-900">{inv.invoiceNumber}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{inv.monthPeriod} • Due: {inv.dueDate}</div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                    inv.status === 'paid' ? 'bg-emerald-100 text-emerald-800' :
                    inv.status === 'partial' ? 'bg-amber-100 text-amber-800' :
                    'bg-rose-100 text-rose-800'
                  }`}>
                    {inv.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/80">
                  <div>
                    <span className="text-slate-500">Sisa Tagihan:</span>
                    <span className="font-extrabold text-slate-900 ml-1">
                      Rp {inv.remainingAmount.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => generateInvoicePDF(inv)}
                      className="p-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 transition-colors"
                      title="Download Kwitansi / Invoice PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {inv.remainingAmount > 0 && (
                      <button
                        onClick={() => setSelectedPaymentModalInvoice(inv)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
                      >
                        Bayar Sekarang (QRIS/VA)
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Academic Report Card Access (With Payment Lock Status) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-purple-600" />
              Rapor Evaluasi & Nilai Akademik
            </h3>
            {isReportLocked ? (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold flex items-center gap-1">
                <Lock className="w-3 h-3 text-rose-600" /> TERKUNCI SPP
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                <Unlock className="w-3 h-3 text-emerald-600" /> TERBUKA
              </span>
            )}
          </div>

          {isReportLocked ? (
            <div className="p-5 bg-rose-50 border border-rose-200 rounded-xl text-center space-y-3">
              <Lock className="w-10 h-10 text-rose-600 mx-auto" />
              <h4 className="font-bold text-rose-900 text-sm">Akses Rapor Terkunci Sementara</h4>
              <p className="text-xs text-rose-700 max-w-sm mx-auto">
                Terdapat tunggakan pembayaran SPP. Silahkan lakukan pelunasan tagihan di sebelah kiri untuk membuka dokumen Rapor & Sertifikat secara otomatis.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-emerald-900 text-xs">Rapor Semester 1 (TA 2025/2026)</h4>
                  <p className="text-[11px] text-emerald-700 mt-0.5">Rata-rata Nilai: 88.5 (Predikat A)</p>
                </div>
                <button
                  onClick={() => generateReportCardPDF(mockReportCard, student.fullName)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg shadow-sm flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download Rapor PDF
                </button>
              </div>

              {/* Sample Grades Preview */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="font-semibold text-slate-700 border-b border-slate-200 pb-1">Nilai Mata Pelajaran:</div>
                {grades.map(g => (
                  <div key={g.id} className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-800 font-medium">{g.subject}</span>
                    <span className="font-bold text-blue-600">Skor: {g.finalScore} ({g.finalGrade})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Instant Payment Gateway Modal */}
      {selectedPaymentModalInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-600" /> Gateway Pembayaran Instan
              </h3>
              <button 
                onClick={() => setSelectedPaymentModalInvoice(null)}
                className="text-xs text-slate-400 hover:text-slate-700"
              >
                Batal
              </button>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs space-y-1">
              <div className="text-blue-900 font-bold">{selectedPaymentModalInvoice.invoiceNumber}</div>
              <div className="text-blue-700">Total Tagihan: <strong>Rp {selectedPaymentModalInvoice.remainingAmount.toLocaleString('id-ID')}</strong></div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Pilih Metode Pembayaran:</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('qris')}
                  className={`p-2.5 rounded-xl border text-center font-medium transition-all ${
                    paymentMethod === 'qris' ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <QrCode className="w-5 h-5 mx-auto mb-1 text-blue-600" /> QRIS Instant
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('virtual_account')}
                  className={`p-2.5 rounded-xl border text-center font-medium transition-all ${
                    paymentMethod === 'virtual_account' ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Building className="w-5 h-5 mx-auto mb-1 text-blue-600" /> Virtual Account
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('transfer')}
                  className={`p-2.5 rounded-xl border text-center font-medium transition-all ${
                    paymentMethod === 'transfer' ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <CreditCard className="w-5 h-5 mx-auto mb-1 text-blue-600" /> Bank Transfer
                </button>
              </div>
            </div>

            {paymentMethod === 'qris' && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-2">
                <div className="w-32 h-32 bg-white border-2 border-slate-900 mx-auto rounded-lg p-2 flex items-center justify-center font-mono font-bold text-[10px] text-slate-800">
                  [ SIMULASI QRIS CODE SMU ]
                </div>
                <p className="text-[11px] text-slate-500">Scan via GoPay, OVO, ShopeePay, BCA Mobile</p>
              </div>
            )}

            {paymentDoneMsg && (
              <div className="p-3 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl text-center flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Pembayaran Berhasil Disimulasikan!
              </div>
            )}

            <button
              onClick={handleExecutePayment}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Simulasikan Konfirmasi Pembayaran
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
