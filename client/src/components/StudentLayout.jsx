import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus2,
  History,
  LogOut,
  Building2,
} from 'lucide-react';

const StudentLayout = ({ children }) => {
  const navigate = useNavigate();
  const studentInfo = JSON.parse(localStorage.getItem('studentInfo') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('studentToken');
    localStorage.removeItem('studentInfo');
    navigate('/student/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-700 rounded-xl flex items-center justify-center shadow-sm">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">
                Incubation Report Portal
              </p>
              <p className="text-[11px] text-slate-500">
                {studentInfo.registerNumber} • {studentInfo.teamName}
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/student/dashboard"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </NavLink>

            <NavLink
              to="/student/submit-report"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <FilePlus2 className="w-4 h-4" /> Submit Report
            </NavLink>

            <NavLink
              to="/student/my-reports"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <History className="w-4 h-4" /> My Reports
            </NavLink>
          </nav>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl transition"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        {/* Mobile Bottom Nav Bar */}
        <div className="md:hidden border-t border-slate-100 px-2 py-1.5 flex justify-around bg-white">
          <NavLink
            to="/student/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
              }`
            }
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Home
          </NavLink>
          <NavLink
            to="/student/submit-report"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
              }`
            }
          >
            <FilePlus2 className="w-3.5 h-3.5" /> Submit
          </NavLink>
          <NavLink
            to="/student/my-reports"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
              }`
            }
          >
            <History className="w-3.5 h-3.5" /> History
          </NavLink>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 lg:py-8">
        {children}
      </main>
    </div>
  );
};

export default StudentLayout;
