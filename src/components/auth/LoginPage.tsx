import React, { useState } from 'react';
import { 
  Lock, 
  User, 
  KeyRound, 
  ArrowLeft, 
  AlertCircle,
  Eye,
  EyeOff,
  School
} from 'lucide-react';
import { SystemUser, UserProfile, AppTab } from '../../types';

interface LoginPageProps {
  users: SystemUser[];
  onLoginSuccess: (userProfile: UserProfile, allowedTabs: AppTab[]) => void;
  onBackToLanding: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  users,
  onLoginSuccess,
  onBackToLanding
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      setErrorMsg('Silakan masukkan username dan password.');
      return;
    }

    // Find user in users array
    const matchedUser = users.find(
      u => u.username.toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (!matchedUser) {
      setErrorMsg('Username tidak terdaftar dalam sistem.');
      return;
    }

    if (matchedUser.password !== trimmedPassword) {
      setErrorMsg('Password yang Anda masukkan salah.');
      return;
    }

    if (matchedUser.isActive === false) {
      setErrorMsg('Akun pengguna ini sedang dinonaktifkan.');
      return;
    }

    // Login successful
    const userProfile: UserProfile = {
      id: matchedUser.id,
      name: matchedUser.fullName,
      username: matchedUser.username,
      email: matchedUser.email || `${matchedUser.username}@smu-system.id`,
      role: matchedUser.role,
      branch: matchedUser.branch || 'Kantor Pusat',
      allowedTabs: matchedUser.allowedTabs,
      isSuperAdmin: matchedUser.isSuperAdmin,
      linkedStudentId: matchedUser.linkedStudentId,
      linkedStudentName: matchedUser.linkedStudentName,
      parentPhone: matchedUser.parentPhone
    };

    onLoginSuccess(userProfile, matchedUser.allowedTabs);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center px-4 py-12 relative font-sans selection:bg-blue-600 selection:text-white">
      {/* Background Soft Blurs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-100/60 rounded-full blur-3xl" />
      </div>

      {/* Top Back Button */}
      <div className="absolute top-6 left-6 z-20">
        <button
          onClick={onBackToLanding}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-slate-600" />
          <span>Kembali ke Landing Page</span>
        </button>
      </div>

      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-xl z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 mx-auto flex items-center justify-center shadow-lg shadow-blue-600/20 mb-4">
            <School className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">SMU</h1>
          <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mt-0.5">System Management Universal</p>
          <p className="text-xs text-slate-500 mt-1">Portal Login Terproteksi</p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-6 bg-rose-50 border border-rose-200 rounded-2xl p-3.5 flex items-start gap-3 text-xs text-rose-700 animate-shake">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Masukkan username Anda"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Masukkan password Anda"
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 mt-2"
          >
            <Lock className="w-4 h-4" />
            <span>Masuk ke System Portal</span>
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-200 text-center text-[11px] text-slate-500">
          <p>SMU — System Management Universal Security v2.5</p>
        </div>
      </div>
    </div>
  );
};
