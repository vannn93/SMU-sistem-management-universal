import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  ShieldCheck, 
  CheckSquare, 
  Square, 
  Edit3, 
  Trash2, 
  Key, 
  Lock, 
  Check, 
  X, 
  Building2, 
  KeyRound, 
  Eye, 
  EyeOff,
  UserCheck,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { SystemUser, UserRole, AppTab, Student } from '../../types';
import { ALL_APP_TABS, ALL_TAB_IDS } from '../../lib/mockData';
import { ConfirmModal } from '../common/ConfirmModal';

interface UserManagerProps {
  users: SystemUser[];
  students?: Student[];
  onAddUser: (newUser: SystemUser) => void;
  onUpdateUser: (updatedUser: SystemUser) => void;
  onDeleteUser: (userId: string) => void;
  currentUserId: string;
}

export const UserManager: React.FC<UserManagerProps> = ({
  users,
  students = [],
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  currentUserId
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<SystemUser | null>(null);

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('admin_akademik');
  const [branch, setBranch] = useState('Kantor Pusat - Jakarta');
  const [allowedTabs, setAllowedTabs] = useState<AppTab[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [linkedStudentId, setLinkedStudentId] = useState('');
  const [linkedStudentName, setLinkedStudentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [showPasswordInTable, setShowPasswordInTable] = useState<{ [id: string]: boolean }>({});
  const [formError, setFormError] = useState('');

  // Default tab presets per role
  const getRoleDefaultTabs = (targetRole: UserRole): AppTab[] => {
    switch (targetRole) {
      case 'super_admin':
      case 'direktur':
        return ALL_TAB_IDS;
      case 'manager':
        return ALL_TAB_IDS.filter(t => t !== 'system_users');
      case 'admin_keuangan':
        return ['dashboard', 'finance_autobilling', 'finance_cashexpense', 'finance_budget', 'finance_reports', 'whatsapp_reminders'];
      case 'admin_akademik':
        return ['dashboard', 'academic_students', 'academic_programs', 'academic_grades', 'inventory_assets', 'whatsapp_reminders'];
      case 'tutor':
        return ['dashboard', 'academic_grades', 'hrms_tutorhonor'];
      case 'orang_tua':
        return ['dashboard', 'finance_autobilling', 'academic_grades'];
      default:
        return ['dashboard'];
    }
  };

  const openAddModal = () => {
    setEditingUser(null);
    setUsername('');
    setPassword('');
    setFullName('');
    setEmail('');
    setRole('admin_akademik');
    setBranch('Kantor Pusat - Jakarta');
    setAllowedTabs(getRoleDefaultTabs('admin_akademik'));
    setIsActive(true);
    setLinkedStudentId('');
    setLinkedStudentName('');
    setParentPhone('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (user: SystemUser) => {
    setEditingUser(user);
    setUsername(user.username);
    setPassword(user.password);
    setFullName(user.fullName);
    setEmail(user.email || '');
    setRole(user.role);
    setBranch(user.branch);
    setAllowedTabs(user.allowedTabs || []);
    setIsActive(user.isActive);
    setLinkedStudentId(user.linkedStudentId || '');
    setLinkedStudentName(user.linkedStudentName || '');
    setParentPhone(user.parentPhone || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    // Suggest default tabs for this role
    setAllowedTabs(getRoleDefaultTabs(newRole));
  };

  const handleSelectStudentForParent = (stdId: string) => {
    setLinkedStudentId(stdId);
    const selectedStd = students.find(s => s.id === stdId);
    if (selectedStd) {
      setLinkedStudentName(selectedStd.fullName);
      setParentPhone(selectedStd.parentPhone || '');
      if (!fullName || fullName.startsWith('Wali Murid')) {
        setFullName(`Wali Murid (${selectedStd.parentName || selectedStd.fullName})`);
      }
      if (!username) {
        setUsername(`ortu_${selectedStd.studentIdNumber || selectedStd.id.slice(-4)}`);
      }
      if (!email && selectedStd.parentEmail) {
        setEmail(selectedStd.parentEmail);
      }
    } else {
      setLinkedStudentName('');
      setParentPhone('');
    }
  };

  const toggleTabPermission = (tabId: AppTab) => {
    if (allowedTabs.includes(tabId)) {
      setAllowedTabs(allowedTabs.filter(t => t !== tabId));
    } else {
      setAllowedTabs([...allowedTabs, tabId]);
    }
  };

  const selectAllTabs = () => {
    setAllowedTabs(ALL_TAB_IDS);
  };

  const clearAllTabs = () => {
    setAllowedTabs(['dashboard']); // Always keep dashboard
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedUsername = username.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedFullName = fullName.trim();

    if (!trimmedUsername || !trimmedPassword || !trimmedFullName) {
      setFormError('Username, Password, dan Nama Lengkap wajib diisi.');
      return;
    }

    // Check duplicate username if adding new or changing username
    const existing = users.find(u => u.username.toLowerCase() === trimmedUsername && u.id !== editingUser?.id);
    if (existing) {
      setFormError(`Username "${trimmedUsername}" sudah digunakan oleh user lain.`);
      return;
    }

    if (allowedTabs.length === 0) {
      setFormError('Pilih minimal satu hak akses modul (misal: Dashboard Utama).');
      return;
    }

    if (editingUser) {
      const updated: SystemUser = {
        ...editingUser,
        username: trimmedUsername,
        password: trimmedPassword,
        fullName: trimmedFullName,
        email: email.trim(),
        role: role,
        branch: branch,
        allowedTabs: allowedTabs,
        isActive: isActive,
        isSuperAdmin: role === 'super_admin',
        linkedStudentId: role === 'orang_tua' ? linkedStudentId : undefined,
        linkedStudentName: role === 'orang_tua' ? linkedStudentName : undefined,
        parentPhone: role === 'orang_tua' ? parentPhone : undefined
      };
      onUpdateUser(updated);
    } else {
      const newUser: SystemUser = {
        id: `usr-${Date.now().toString().slice(-4)}`,
        username: trimmedUsername,
        password: trimmedPassword,
        fullName: trimmedFullName,
        email: email.trim() || `${trimmedUsername}@smu-system.id`,
        role: role,
        branch: branch,
        allowedTabs: allowedTabs,
        isActive: isActive,
        isSuperAdmin: role === 'super_admin',
        linkedStudentId: role === 'orang_tua' ? linkedStudentId : undefined,
        linkedStudentName: role === 'orang_tua' ? linkedStudentName : undefined,
        parentPhone: role === 'orang_tua' ? parentPhone : undefined,
        createdAt: new Date().toISOString().split('T')[0]
      };
      onAddUser(newUser);
    }

    setIsModalOpen(false);
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswordInTable(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.branch.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'super_admin':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">Super Admin</span>;
      case 'direktur':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-300">Direktur</span>;
      case 'manager':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-300">Manager</span>;
      case 'admin_keuangan':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">Admin Keuangan</span>;
      case 'admin_akademik':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-300">Admin Akademik</span>;
      case 'tutor':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-300">Tutor Pengajar</span>;
      case 'orang_tua':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-300">Orang Tua / Siswa</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">{r}</span>;
    }
  };

  // Group tabs for modal checkboxes
  const groupedTabs = ALL_APP_TABS.reduce((acc, tab) => {
    if (!acc[tab.group]) acc[tab.group] = [];
    acc[tab.group].push(tab);
    return acc;
  }, {} as Record<string, typeof ALL_APP_TABS>);

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Manajemen Pengguna & Hak Akses</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tambah user baru, atur password, peran, serta tentukan modul mana saja yang boleh diakses.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah User Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Cari username, nama, atau cabang..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-medium text-slate-500 shrink-0">Filter Peran:</span>
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Semua Peran</option>
            <option value="super_admin">Super Admin</option>
            <option value="direktur">Direktur</option>
            <option value="manager">Manager</option>
            <option value="admin_keuangan">Admin Keuangan</option>
            <option value="admin_akademik">Admin Akademik</option>
            <option value="tutor">Tutor Pengajar</option>
            <option value="orang_tua">Orang Tua / Siswa</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">User & Account</th>
                <th className="px-5 py-3.5">Password</th>
                <th className="px-5 py-3.5">Peran & Cabang</th>
                <th className="px-5 py-3.5">Akses Modul</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="font-medium text-slate-600">Tidak ada pengguna ditemukan.</p>
                    <p className="text-[11px] mt-0.5">Klik "Tambah User Baru" untuk menambahkan akun.</p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => {
                  const allowedCount = user.allowedTabs ? user.allowedTabs.length : 0;
                  const isVisiblePassword = showPasswordInTable[user.id];

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm border border-blue-100">
                            {user.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{user.fullName}</p>
                            <p className="font-mono text-[11px] text-blue-600 font-semibold">@{user.username}</p>
                            {user.role === 'orang_tua' && user.linkedStudentName && (
                              <p className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium mt-0.5 inline-block border border-emerald-200">
                                Wali dari: <strong>{user.linkedStudentName}</strong>
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono bg-slate-100 px-2.5 py-1 rounded border border-slate-200 text-[11px]">
                            {isVisiblePassword ? user.password : '••••••••'}
                          </span>
                          <button
                            onClick={() => togglePasswordVisibility(user.id)}
                            className="text-slate-400 hover:text-slate-600 p-1"
                            title="Tampilkan / Sembunyikan Password"
                          >
                            {isVisiblePassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <div>{getRoleBadge(user.role)}</div>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            {user.branch}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[11px]">
                            {allowedCount} Modul Diizinkan
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {user.isActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                            Non-Aktif
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(user)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit User & Hak Akses"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {user.username !== 'super_admin' && (
                            <button
                              onClick={() => setDeleteTarget(user)}
                              className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Hapus User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form Add / Edit User */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 text-white rounded-xl">
                  {editingUser ? <Edit3 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-bold text-base">
                    {editingUser ? `Edit User: @${editingUser.username}` : 'Tambah User Baru'}
                  </h3>
                  <p className="text-xs text-slate-400">Atur kredensial dan hak akses modul sistem</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveUser} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-medium">
                  {formError}
                </div>
              )}

              {/* Basic User Info */}
              <div className="space-y-4">
                <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                  1. Informasi Kredensial User
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username Login *
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      placeholder="e.g. admin_akademik1"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password *
                    </label>
                    <input
                      type="text"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="e.g. Budi Santoso, S.Pd."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email (Opsional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="e.g. budi@smu-system.id"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Peran (Role)
                    </label>
                    <select
                      value={role}
                      onChange={e => handleRoleChange(e.target.value as UserRole)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="super_admin">Super Admin (Akses Penuh)</option>
                      <option value="direktur">Direktur Utama</option>
                      <option value="manager">Manager Operasional</option>
                      <option value="admin_keuangan">Admin Keuangan (FMS)</option>
                      <option value="admin_akademik">Admin Akademik (AMS)</option>
                      <option value="tutor">Tutor / Pengajar</option>
                      <option value="orang_tua">Orang Tua / Wali Siswa</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Cabang / Unit
                    </label>
                    <input
                      type="text"
                      value={branch}
                      onChange={e => setBranch(e.target.value)}
                      placeholder="Kantor Pusat - Jakarta"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Parent - Student Link Section */}
                {role === 'orang_tua' && (
                  <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200 space-y-3">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-emerald-700" />
                      <h5 className="text-xs font-bold text-emerald-900">Hubungkan dengan Siswa / Anak Terdaftar</h5>
                    </div>
                    <p className="text-[11px] text-emerald-800">
                      Pilih siswa di database untuk menghubungkan user orang tua ini langsung ke Rapor, Presensi, & Tagihan SPP:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-900 mb-1">Pilih Siswa Terdaftar *</label>
                        <select
                          value={linkedStudentId}
                          onChange={e => handleSelectStudentForParent(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-300 text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="">-- Pilih Siswa dari Database --</option>
                          {students.map(s => (
                            <option key={s.id} value={s.id}>
                              {s.fullName} ({s.studentIdNumber || 'NIS: -'}) - Ortu: {s.parentName || '-'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-900 mb-1">No. WhatsApp Orang Tua</label>
                        <input
                          type="text"
                          value={parentPhone}
                          onChange={e => setParentPhone(e.target.value)}
                          placeholder="e.g. 081234567890"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-300 text-xs text-slate-900 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="isActiveCheck"
                    checked={isActive}
                    onChange={e => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-slate-300"
                  />
                  <label htmlFor="isActiveCheck" className="text-xs font-medium text-slate-700">
                    Akun Aktif (Dapat Login)
                  </label>
                </div>
              </div>

              <hr className="border-slate-200" />

              {/* Granular Module Tab Access */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                      2. Hak Akses Modul Sistem ({allowedTabs.length} Terpilih)
                    </h4>
                    <p className="text-[11px] text-slate-500">Centang modul yang boleh dibuka oleh user ini:</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={selectAllTabs}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold"
                    >
                      Pilih Semua
                    </button>
                    <button
                      type="button"
                      onClick={clearAllTabs}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  {Object.entries(groupedTabs).map(([groupName, groupTabs]) => (
                    <div key={groupName} className="space-y-2">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80 pb-1">
                        {groupName}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {groupTabs.map(tab => {
                          const isChecked = allowedTabs.includes(tab.id);
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => toggleTabPermission(tab.id)}
                              className={`flex items-center gap-2.5 p-2.5 rounded-xl text-left border text-xs transition-all ${
                                isChecked
                                  ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold shadow-xs'
                                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {isChecked ? (
                                <CheckSquare className="w-4 h-4 text-blue-600 shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                              <span>{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20"
                >
                  {editingUser ? 'Simpan Perubahan' : 'Tambah User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete User Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Akun Pengguna"
        message={`Apakah Anda yakin ingin menghapus pengguna @${deleteTarget?.username} (${deleteTarget?.fullName}) dari hak akses sistem?`}
        confirmLabel="Ya, Hapus User"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && onDeleteUser) {
            onDeleteUser(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

    </div>
  );
};
