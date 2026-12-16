import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import {
  ArrowLeft,
  Calendar,
  User,
  Hash,
  Users,
  BookOpen,
  CheckSquare,
  AlertTriangle,
  Compass,
  Printer,
} from 'lucide-react';

const ReportDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/admin/reports/${id}`);
        setReport(data);
      } catch (err) {
        console.error('Error loading report details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  return (
    <AdminLayout
      title="Individual Report Details"
      subtitle="Complete daily learning and practical activity log"
    >
      {/* Top Action Bar */}
      <div className="flex items-center justify-between mb-6 print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-700 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Reports
        </button>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl shadow-sm transition"
        >
          <Printer className="w-4 h-4" /> Print / Save PDF
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          Loading report details...
        </div>
      ) : !report ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-red-600">
          Report not found or may have been removed.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Student & Team Metadata Header */}
          <div className="bg-slate-900 text-white p-6 lg:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
                  <Calendar className="w-3.5 h-3.5" /> Submission Date: {report.date}
                </div>
                <h2 className="text-2xl font-bold">{report.studentId?.name}</h2>
                <p className="text-slate-300 text-sm mt-1">
                  {report.studentId?.degree} {report.studentId?.department} •{' '}
                  {report.studentId?.yearOfStudy}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    report.status === 'Completed'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : report.status === 'In Progress'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  Status: {report.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-800 text-sm">
              <div className="flex items-center gap-2.5">
                <Hash className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-[11px] text-slate-400">Register Number</p>
                  <p className="font-mono font-semibold">{report.studentId?.registerNumber}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-[11px] text-slate-400">Incubation Team</p>
                  <p className="font-semibold">{report.teamId?.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-[11px] text-slate-400">Team Mentor</p>
                  <p className="font-semibold">{report.teamId?.mentorName || 'Not Assigned'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Report Content Sections */}
          <div className="p-6 lg:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1.5">
                  <BookOpen className="w-4 h-4" /> Subject / Technology Studied
                </div>
                <p className="text-sm font-semibold text-slate-900">{report.subject}</p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1.5">
                  <CheckSquare className="w-4 h-4" /> Topics Learned Today
                </div>
                <p className="text-sm text-slate-800 whitespace-pre-line">{report.topicsLearned}</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Detailed Description of Today's Activities
              </h3>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                {report.activities}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Practical Work / Tasks Completed
              </h3>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                {report.practicalWork}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
                  <AlertTriangle className="w-4 h-4" /> Challenges Faced
                </h3>
                <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-200/70 text-sm text-slate-800 whitespace-pre-line">
                  {report.challenges || 'No challenges reported.'}
                </div>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
                  <Compass className="w-4 h-4" /> Tomorrow's Learning Plan
                </h3>
                <div className="bg-emerald-50/50 rounded-xl p-4 border border-emerald-200/70 text-sm text-slate-800 whitespace-pre-line">
                  {report.tomorrowPlan}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default ReportDetails;
