import React from 'react';
import { Student, StudentGrade, ReportCard, Invoice } from '../../types';
import { generateReportCardPDF } from '../../lib/exportUtils';
import { GraduationCap, Lock, Unlock, Download, FileCheck2 } from 'lucide-react';

interface AcademicGradesReportsProps {
  students: Student[];
  grades: StudentGrade[];
  invoices: Invoice[];
  onToggleWaiver: (studentId: string) => void;
}

export const AcademicGradesReports: React.FC<AcademicGradesReportsProps> = ({
  students,
  grades,
  invoices,
  onToggleWaiver
}) => {
  return (
    <div className="space-y-6">
      
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-blue-600" />
          Rapor Evaluasi, Nilai & Pembatasan Akses Keuangan
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Status lunas SPP di modul FMS menentukan apakah dokumen Rapor & Sertifikat dapat diunduh.
        </p>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-y border-slate-200">
            <tr>
              <th className="py-2.5 px-3">NIS</th>
              <th className="py-2.5 px-3">Nama Siswa</th>
              <th className="py-2.5 px-3">Program</th>
              <th className="py-2.5 px-3">Status Pembayaran FMS</th>
              <th className="py-2.5 px-3">Status Rapor Digital</th>
              <th className="py-2.5 px-3 text-right">Aksi Rapor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map(std => {
              const hasUnpaid = invoices.some(i => i.studentId === std.id && i.remainingAmount > 0) && !std.hasBypassWaiver;

              const reportCard: ReportCard = {
                id: `rc-${std.id}`,
                studentId: std.id,
                studentName: std.fullName,
                programName: std.programName,
                semester: 'Semester 1',
                academicYear: '2025/2026',
                issuedDate: '2026-07-20',
                grades: grades,
                overallGPA: 88.5,
                isLockedDueToPayment: hasUnpaid
              };

              return (
                <tr key={std.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{std.studentIdNumber}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{std.fullName}</td>
                  <td className="py-3 px-3 text-slate-600">{std.programName}</td>
                  <td className="py-3 px-3">
                    {hasUnpaid ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                        ADA TUNGGAKAN
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        LUNAS / DISPENSASI
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    {hasUnpaid ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                        <Lock className="w-3 h-3 text-rose-600" /> TERKUNCI
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <Unlock className="w-3 h-3 text-emerald-600" /> TERBUKA
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => generateReportCardPDF(reportCard, std.fullName)}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-medium text-[11px] rounded-lg shadow-sm flex items-center gap-1 ml-auto"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Rapor PDF
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
};
