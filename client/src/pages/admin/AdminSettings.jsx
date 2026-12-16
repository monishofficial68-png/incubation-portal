import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import { UserCog, Lock, CheckCircle2, AlertCircle, LogOut, CalendarClock } from 'lucide-react';

const AdminSettings = () => {
  const navigate = useNavigate();

  // Profile & Reporting Config State
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    academicYear: '2026-2027',
    dailyDeadline: '20:00',
    allowWeekendSubmissions: true,
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  // Password Change State
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await API.get('/admin/profile');
        setProfile({
          name: data.name || '',
          email: data.email || '',
          academicYear: data.academicYear || '2026-2027',
          dailyDeadline: data.dailyDeadline || '20:00',
          allowWeekendSubmissions: data.allowWeekendSubmissions ?? true,
        });
      } catch (err) {
        console.error(err);
      }
    };
    loadProfile();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const { data } = await API.put('/admin/profile', profile);
      localStorage.setItem('adminInfo', JSON.stringify(data.admin));
      setProfileMsg({ type: 'success', text: data.message });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update settings',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMsg(null);
    if (passwords.newPassword !== passwords.confirmPassword) {
      return setPassMsg({ type: 'error', text: 'New passwords do not match' });
    }
    setSavingPass(true);
    try {
      const { data } = await API.put('/admin/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPassMsg({ type: 'success', text: data.message });
    } catch (err) {
      setPassMsg({
        type: 'error',
        text: err.response?.data?.message || 'Password update failed',
      });
    } finally {
      setSavingPass(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminInfo');
    navigate('/admin/login');
  };

  return (
    <AdminLayout
      title="Admin Settings"
      subtitle="Manage coordinator profile, academic year, reporting rules, and account security"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Profile & Academic Configuration */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2.5 mb-5">
            <UserCog className="w-5 h-5 text-blue-700" />
            <h2 className="text-base font-bold text-slate-900">
              Coordinator Profile & Reporting Configuration
            </h2>
          </div>

          {profileMsg && (
            <div
              className={`mb-4 flex items-center gap-2 text-xs px-3.5 py-2.5 rounded-xl ${
                profileMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {profileMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Coordinator Name
                </label>
                <input
                  type="text"
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                <CalendarClock className="w-4 h-4 text-blue-700" /> Academic & Reporting Rules
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    value={profile.academicYear}
                    onChange={(e) => setProfile({ ...profile, academicYear: e.target.value })}
                    placeholder="2026-2027"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Daily Target Cutoff Time
                  </label>
                  <input
                    type="time"
                    value={profile.dailyDeadline}
                    onChange={(e) => setProfile({ ...profile, dailyDeadline: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <label className="mt-4 flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.allowWeekendSubmissions}
                  onChange={(e) =>
                    setProfile({ ...profile, allowWeekendSubmissions: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-blue-700"
                />
                <span>Allow student report submissions on weekends</span>
              </label>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition"
              >
                {savingProfile ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Security & Session */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-5">
              <Lock className="w-5 h-5 text-slate-800" />
              <h2 className="text-base font-bold text-slate-900">Change Password</h2>
            </div>

            {passMsg && (
              <div
                className={`mb-4 flex items-center gap-2 text-xs px-3.5 py-2.5 rounded-xl ${
                  passMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                <span>{passMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passwords.currentPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, currentPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwords.confirmPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, confirmPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingPass}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-2.5 rounded-xl transition"
              >
                {savingPass ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-red-100 p-5 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Sign Out of Admin Portal</h3>
              <p className="text-xs text-slate-500">End your current coordinator session</p>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-4 py-2.5 rounded-xl transition"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
