import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import API from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import {
  Users,
  GraduationCap,
  CheckCircle2,
  Clock,
  Calendar,
  ArrowUpRight,
  FileText,
} from 'lucide-react';

const getTodayStr = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().split('T')[0];
};

const AdminDashboard = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDashboard = async (dateVal) => {
    try {
      setLoading(true);
      const { data } = await API.get(`/admin/dashboard-stats?date=${dateVal}`);
      setStats(data);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard(selectedDate);
  }, [selectedDate]);

  const kpis = stats?.kpis || {
    totalTeams: 0,
    totalStudents: 0,
    submittedToday: 0,
    pendingSubmissions: 0,
  };

  return (
    <AdminLayout
      title="Coordinator Dashboard"
      subtitle="Real-time incubation learning progress, daily submissions, and team activity"
    >
      {/* Date Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <p className="text-sm text-slate-600">
          Showing submission overview for{' '}
          <span className="font-semibold text-slate-900">{selectedDate}</span>
        </p>
        <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-sm self-start">
          <Calendar className="w-4 h-4 text-blue-600" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm text-slate-800 font-medium focus:outline-none"
          />
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
        <div
          onClick={() => navigate('/admin/teams')}
          className="cursor-pointer bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Teams
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{loading ? '—' : kpis.totalTeams}</p>
          <p className="text-xs text-slate-500 mt-1">Active incubation squads</p>
        </div>

        <div
          onClick={() => navigate('/admin/students')}
          className="cursor-pointer bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Students
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{loading ? '—' : kpis.totalStudents}</p>
          <p className="text-xs text-slate-500 mt-1">Enrolled student innovators</p>
        </div>

        <div
          onClick={() => navigate('/admin/reports')}
          className="cursor-pointer bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Submitted Today
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-emerald-700">
            {loading ? '—' : kpis.submittedToday}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {kpis.totalStudents > 0
              ? `${Math.round((kpis.submittedToday / kpis.totalStudents) * 100)}% completion`
              : 'No students enrolled'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pending Submissions
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-amber-600">
            {loading ? '—' : kpis.pendingSubmissions}
          </p>
          <p className="text-xs text-slate-500 mt-1">Awaiting daily log</p>
        </div>
      </div>

      {/* Middle Row: Weekly Activity Chart + Team-wise Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-7">
        {/* Weekly Activity Recharts BarChart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Weekly Activity Chart</h2>
              <p className="text-xs text-slate-500">Daily report submissions over the last 7 days</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.weeklyActivity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="reports"
                  name="Reports Submitted"
                  fill="#1d4ed8"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Team-Wise Submission Statistics */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Team-wise Statistics</h2>
              <p className="text-xs text-slate-500">Today's submission rate per team</p>
            </div>
            <button
              onClick={() => navigate('/admin/teams')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Manage
            </button>
          </div>

          {!stats?.teamStats?.length ? (
            <p className="text-sm text-slate-400 my-auto text-center py-8">
              No teams configured yet.
            </p>
          ) : (
            <div className="space-y-4 overflow-y-auto max-h-64 pr-1">
              {stats.teamStats.map((team) => (
                <div key={team._id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate">{team.name}</span>
                    <span className="font-mono font-semibold text-slate-600">
                      {team.submittedToday}/{team.memberCount} ({team.completionRate}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-300"
                      style={{ width: `${team.completionRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Recent Submissions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Daily Submissions</h2>
            <p className="text-xs text-slate-500">Latest student reports across all teams</p>
          </div>
          <button
            onClick={() => navigate('/admin/reports')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            View All Reports <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {!stats?.recentSubmissions?.length ? (
          <div className="p-10 text-center text-sm text-slate-400">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            No reports submitted yet. Once students submit daily logs, they appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Student</th>
                  <th className="py-3 px-5">Team</th>
                  <th className="py-3 px-5">Subject / Tech</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {stats.recentSubmissions.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-5 font-mono text-xs text-slate-600">{r.date}</td>
                    <td className="py-3 px-5">
                      <p className="font-semibold text-slate-900">{r.studentId?.name}</p>
                      <p className="text-xs font-mono text-slate-500">
                        {r.studentId?.registerNumber}
                      </p>
                    </td>
                    <td className="py-3 px-5">
                      <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
                        {r.teamId?.name}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-slate-700 font-medium">{r.subject}</td>
                    <td className="py-3 px-5">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          r.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : r.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        onClick={() => navigate(`/admin/reports/${r._id}`)}
                        className="text-xs font-semibold text-blue-700 hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
