import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentAPI from '../../services/studentApi';
import StudentLayout from '../../components/StudentLayout';
import {
  FilePlus2,
  CheckCircle2,
  Clock,
  Users,
  Hash,
  BookOpen,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

const StudentDashboard = () => {
  const [profileData, setProfileData] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [meRes, reportsRes] = await Promise.all([
          StudentAPI.get('/me'),
          StudentAPI.get('/my-reports'),
        ]);
        setProfileData(meRes.data);
        localStorage.setItem('studentInfo', JSON.stringify(meRes.data.student));
        setRecentReports(reportsRes.data.slice(0, 5));
      } catch (err) {
        console.error('Student dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const student = profileData?.student || JSON.parse(localStorage.getItem('studentInfo') || '{}');
  const hasSubmittedToday = profileData?.hasSubmittedToday;
  const allowResubmit = student?.allowResubmit;

  return (
    <StudentLayout>
      {/* Welcome Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 lg:p-8 text-white mb-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
              Welcome Back • {profileData?.today || 'Today'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">{student.name}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-lg font-mono">
                <Hash className="w-3.5 h-3.5 text-blue-400" />
                {student.registerNumber}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-lg">
                <Users className="w-3.5 h-3.5 text-blue-400" />
                {student.teamName}
              </span>
              <span>
                {student.degree} {student.department} ({student.yearOfStudy})
              </span>
            </div>
          </div>

          {/* Primary Action Button */}
          <div>
            {!hasSubmittedToday || allowResubmit ? (
              <button
                onClick={() => navigate('/student/submit-report')}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-md transition"
              >
                {allowResubmit && hasSubmittedToday ? (
                  <>
                    <RefreshCw className="w-4 h-4" /> Resubmit Today's Report
                  </>
                ) : (
                  <>
                    <FilePlus2 className="w-4 h-4" /> Submit Daily Report
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={() => navigate('/student/my-reports')}
                className="inline-flex items-center gap-2 bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold text-sm px-5 py-3 rounded-xl"
              >
                <CheckCircle2 className="w-4 h-4" /> Today's Report Submitted
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-7">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Today's Report Status
          </p>
          {loading ? (
            <p className="text-sm text-slate-400">Checking...</p>
          ) : hasSubmittedToday ? (
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-lg">
              <CheckCircle2 className="w-5 h-5" />
              <span>Submitted</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-amber-600 font-bold text-lg">
              <Clock className="w-5 h-5" />
              <span>Pending Submission</span>
            </div>
          )}
          <p className="text-xs text-slate-500 mt-1">
            {hasSubmittedToday
              ? allowResubmit
                ? 'Coordinator enabled resubmission for today.'
                : 'Your log for today is safely recorded.'
              : 'Please log your learning activities before leaving.'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Assigned Incubation Team
          </p>
          <p className="text-lg font-bold text-slate-900">{student.teamName}</p>
          <p className="text-xs text-slate-500 mt-1">
            Mentor: {student.mentorName || 'Coordinator Assigned'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Recent Logs Loaded
          </p>
          <p className="text-2xl font-bold text-blue-700">{recentReports.length}</p>
          <p className="text-xs text-slate-500 mt-1">Private personal learning archive</p>
        </div>
      </div>

      {/* Previous Reports Preview */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Submission History</h2>
            <p className="text-xs text-slate-500">Your latest personal daily activity reports</p>
          </div>
          <button
            onClick={() => navigate('/student/my-reports')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading history...</div>
        ) : recentReports.length === 0 ? (
          <div className="p-10 text-center">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No reports submitted yet</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Click "Submit Daily Report" to record today's progress.
            </p>
            <button
              onClick={() => navigate('/student/submit-report')}
              className="inline-flex items-center gap-2 bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl"
            >
              <FilePlus2 className="w-4 h-4" /> Create First Report
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentReports.map((r) => (
              <div
                key={r._id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-slate-500">{r.date}</span>
                    <span className="text-sm font-bold text-slate-900">{r.subject}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">{r.topicsLearned}</p>
                </div>

                <span
                  className={`self-start sm:self-center text-xs font-semibold px-2.5 py-1 rounded-full ${
                    r.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : r.status === 'In Progress'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentDashboard;
