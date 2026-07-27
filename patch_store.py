import re

with open('src/stores/useAppStore.ts', 'r') as f:
    content = f.read()

# Add types
if 'StudentGrade' not in content:
    content = content.replace("WhatsAppLog \n}", "WhatsAppLog, StudentGrade, WhatsAppTemplate \n}")

# Add state props
if 'grades: StudentGrade[];' not in content:
    content = content.replace("waLogs: WhatsAppLog[];", "waLogs: WhatsAppLog[];\n  grades: StudentGrade[];\n  whatsappTemplates: WhatsAppTemplate[];")

# Add CRUD methods to AppStoreState
if 'addGrade:' not in content:
    content = content.replace("deleteProgram: (id: string) => Promise<void>;", 
"""deleteProgram: (id: string) => Promise<void>;

  addGrade: (grade: StudentGrade) => Promise<void>;
  updateGrade: (grade: StudentGrade) => Promise<void>;
  deleteGrade: (id: string) => Promise<void>;

  addWhatsappTemplate: (template: WhatsAppTemplate) => Promise<void>;
  updateWhatsappTemplate: (template: WhatsAppTemplate) => Promise<void>;
  deleteWhatsappTemplate: (id: string) => Promise<void>;""")

# Add fallback local state
if 'grades: (() => {' not in content:
    content = content.replace("waLogs: (() => {", 
"""grades: (() => {
    const saved = localStorage.getItem('USWAH_GRADES');
    return saved ? JSON.parse(saved) : [];
  })(),
  whatsappTemplates: (() => {
    const saved = localStorage.getItem('USWAH_TEMPLATES');
    return saved ? JSON.parse(saved) : [];
  })(),
  waLogs: (() => {""")

# Add to syncCurrentStateToCloud payload
if 'grades: state.grades,' not in content:
    content = content.replace("whatsAppLogs: state.waLogs", "whatsAppLogs: state.waLogs,\n      grades: state.grades,\n      whatsappTemplates: state.whatsappTemplates")

# Add to subscribeToRealtimeCollections
if 'grades: payload.grades || state.grades,' not in content:
    content = content.replace("waLogs: payload.whatsAppLogs || state.waLogs,", "waLogs: payload.whatsAppLogs || state.waLogs,\n        grades: payload.grades || state.grades,\n        whatsappTemplates: payload.whatsappTemplates || state.whatsappTemplates,")
    
# Add to cache
if "if (payload.grades) localStorage.setItem('USWAH_GRADES'" not in content:
    content = content.replace("if (payload.users) localStorage.setItem('USWAH_USERS', JSON.stringify(payload.users));", "if (payload.users) localStorage.setItem('USWAH_USERS', JSON.stringify(payload.users));\n      if (payload.grades) localStorage.setItem('USWAH_GRADES', JSON.stringify(payload.grades));\n      if (payload.whatsappTemplates) localStorage.setItem('USWAH_TEMPLATES', JSON.stringify(payload.whatsappTemplates));")

# Add imports for gradesRepository and whatsappTemplatesRepository
content = content.replace("whatsAppLogsRepository \n}", "whatsAppLogsRepository,\n  gradesRepository,\n  whatsappTemplatesRepository \n}")

# Add CRUD implementations
impl = """
  addGrade: async (grade) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await gradesRepository.add(grade, userId);
      get().addAuditLog('CREATE_GRADE', 'AMS', `Nilai ditambahkan: ${grade.studentName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Nilai Ditambahkan', message: grade.studentName });
    } catch (error: any) {
      console.error('addGrade error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateGrade: async (grade) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await gradesRepository.update(grade, userId);
      get().addAuditLog('UPDATE_GRADE', 'AMS', `Nilai diperbarui: ${grade.studentName}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Nilai Diperbarui', message: grade.studentName });
    } catch (error: any) {
      console.error('updateGrade error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteGrade: async (id) => {
    try {
      const userId = get().currentUser?.id || 'system';
      const target = get().grades.find(g => g.id === id);
      await gradesRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_GRADE', 'AMS', `Nilai dihapus: ${target?.studentName || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Nilai Dihapus', message: target?.studentName || id });
    } catch (error: any) {
      console.error('deleteGrade error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },

  addWhatsappTemplate: async (template) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await whatsappTemplatesRepository.add(template, userId);
      get().addAuditLog('CREATE_TEMPLATE', 'SYSTEM', `Template WA ditambahkan: ${template.name}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Template Ditambahkan', message: template.name });
    } catch (error: any) {
      console.error('addWhatsappTemplate error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menambahkan Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  updateWhatsappTemplate: async (template) => {
    try {
      const userId = get().currentUser?.id || 'system';
      await whatsappTemplatesRepository.update(template, userId);
      get().addAuditLog('UPDATE_TEMPLATE', 'SYSTEM', `Template WA diperbarui: ${template.name}`);
      useToastStore.getState().addToast({ type: 'success', title: 'Template Diperbarui', message: template.name });
    } catch (error: any) {
      console.error('updateWhatsappTemplate error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Memperbarui Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
  deleteWhatsappTemplate: async (id) => {
    try {
      const userId = get().currentUser?.id || 'system';
      const target = get().whatsappTemplates.find(t => t.id === id);
      await whatsappTemplatesRepository.softDelete(id, userId);
      get().addAuditLog('DELETE_TEMPLATE', 'SYSTEM', `Template WA dihapus: ${target?.name || id}`);
      useToastStore.getState().addToast({ type: 'warning', title: 'Template Dihapus', message: target?.name || id });
    } catch (error: any) {
      console.error('deleteWhatsappTemplate error:', error);
      useToastStore.getState().addToast({ type: 'error', title: 'Gagal Menghapus Data', message: error.message || 'Terjadi kesalahan' });
    }
  },
"""

if 'addGrade: async' not in content:
    content = content.replace("// Reset Actions", impl + "\n  // Reset Actions")

with open('src/stores/useAppStore.ts', 'w') as f:
    f.write(content)
print("Done")
