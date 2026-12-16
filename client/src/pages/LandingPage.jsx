import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  Lock,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-700 rounded-xl flex items-center justify-center shadow-sm">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-base tracking-tight">
                Incubation Daily Report Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/student/login')}
              className="text-xs sm:text-sm font-semibold text-blue-700 hover:bg-blue-50 px-3.5 py-2 rounded-xl transition"
            >
              Student Login
            </button>
            <button
              onClick={() => navigate('/admin/login')}
              className="text-xs sm:text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl transition"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold px-3.5 py-1.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              College Innovation & Incubation Centre
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Track Daily Learning & Startup Progress Across{' '}
              <span className="text-blue-700">Incubation Teams</span>
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              A centralized, privacy-first daily reporting system where student innovators log
              their technical milestones, practical implementations, and daily learning plans
              for coordinator review.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <button
                onClick={() => navigate('/student/login')}
                className="inline-flex items-center justify-center gap-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-3.5 rounded-xl shadow-md transition"
              >
                <GraduationCap className="w-5 h-5" />
                Student Login
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('/admin/login')}
                className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-semibold px-6 py-3.5 rounded-xl shadow-sm transition"
              >
                <ShieldCheck className="w-5 h-5 text-slate-700" />
                Admin / Faculty Login
              </button>
            </div>
          </div>

          {/* Right Feature Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center mb-3">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Strict Individual Privacy
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Every student authenticates with their Register Number and can only view or
                submit their own personal reports.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center mb-3">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Coordinator Analytics & Exports
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Real-time team completion metrics, weekly learning trends, and one-click Excel
                & PDF report generation.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        Incubation Daily Report Portal • College Innovation Cell
      </footer>
    </div>
  );
};

export default LandingPage;
