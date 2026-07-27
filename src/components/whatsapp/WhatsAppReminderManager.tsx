import React, { useState } from 'react';
import { WhatsAppLog, WhatsAppTemplate, Invoice } from '../../types';
import { MessageSquare, Send, CheckCircle2, Clock } from 'lucide-react';

interface WhatsAppReminderManagerProps {
  logs: WhatsAppLog[];
  templates: WhatsAppTemplate[];
  invoices: Invoice[];
  onSendReminder: (phone: string, text: string) => void;
}

export const WhatsAppReminderManager: React.FC<WhatsAppReminderManagerProps> = ({
  logs,
  templates,
  invoices,
  onSendReminder
}) => {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(invoices[0]?.id || '');
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || '');
  const [sentSuccess, setSentSuccess] = useState(false);

  const safeInvoices = Array.isArray(invoices) ? invoices : [];
  const safeTemplates = Array.isArray(templates) ? templates : [];
  const unpaidInvoices = safeInvoices.filter(i => (i.remainingAmount || 0) > 0);

  const handleSend = () => {
    const inv = safeInvoices.find(i => i.id === selectedInvoiceId) || unpaidInvoices[0] || safeInvoices[0];
    if (!inv) {
      alert('Belum ada data tagihan SPP untuk dikirimkan pesan WhatsApp.');
      return;
    }

    const tpl = safeTemplates.find(t => t.id === selectedTemplateId) || safeTemplates[0];

    const templateContent = tpl ? tpl.templateText : 'Yth. Orang Tua dari {NAMA_SISWA}, mohon lakukan pembayaran tagihan {NOMOR_INVOICE} senilai {TOTAL_TAGIHAN}. Terima kasih.';

    const message = templateContent
      .replace('{NAMA_SISWA}', inv.studentName || 'Siswa')
      .replace('{BULAN}', inv.monthPeriod || '-')
      .replace('{TOTAL_TAGIHAN}', `Rp ${(inv.totalAmount || 0).toLocaleString('id-ID')}`)
      .replace('{SISA_TAGIHAN}', `Rp ${(inv.remainingAmount || 0).toLocaleString('id-ID')}`)
      .replace('{TANGGAL_JATUH_TEMPO}', inv.dueDate || '-')
      .replace('{NOMOR_INVOICE}', inv.invoiceNumber || '-')
      .replace('{{parent_name}}', inv.studentName || 'Bapak/Ibu')
      .replace('{{student_name}}', inv.studentName || 'Siswa')
      .replace('{{program_name}}', inv.programName || 'Program Reguler')
      .replace('{{month_period}}', inv.monthPeriod || '-')
      .replace('{{amount}}', (inv.remainingAmount || 0).toLocaleString('id-ID'))
      .replace('{{due_date}}', inv.dueDate || '-')
      .replace('{{invoice_number}}', inv.invoiceNumber || '-');

    onSendReminder(inv.parentPhone || '081234567890', message);
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-emerald-600" />
          Pengingat Otomatis Terjadwal via WhatsApp (H-5 & Due Date)
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Kirim notifikasi tagihan SPP, denda keterlambatan, dan kwitansi pembayaran langsung ke HP orang tua siswa.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bulk Dispatcher */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Dispatcher Pesan WhatsApp</h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Pilih Target Tagihan Siswa</label>
              <select
                value={selectedInvoiceId}
                onChange={(e) => setSelectedInvoiceId(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg bg-white"
              >
                {unpaidInvoices.length === 0 ? (
                  <option value="">Semua Tagihan Sudah Lunas / Belum Ada Tagihan</option>
                ) : (
                  unpaidInvoices.map(i => (
                    <option key={i.id} value={i.id}>
                      {i.studentName} ({i.invoiceNumber}) - Sisa Rp {(i.remainingAmount || 0).toLocaleString('id-ID')}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Template Pesan</label>
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg bg-white"
              >
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>

            {sentSuccess && (
              <div className="p-3 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Pesan WhatsApp Berhasil Dikirim / Simulasi Queue!
              </div>
            )}

            <button
              onClick={handleSend}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" /> Kirim Pengingat WhatsApp Sekarang
            </button>
          </div>
        </div>

        {/* History Log */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">Riwayat Pengiriman WhatsApp (Queue Log)</h3>

          <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
            {logs.map(log => (
              <div key={log.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex justify-between items-center font-bold text-slate-900">
                  <span>{log.recipientName}</span>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                    {log.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 italic">"{log.message}"</p>
                <div className="text-[10px] text-slate-400 font-mono">{log.sentAt} • WA: {log.phone}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
