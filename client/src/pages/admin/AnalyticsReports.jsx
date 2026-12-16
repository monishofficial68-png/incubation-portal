import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import API from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import { BarChart3, Award, BookOpen, TrendingUp } from 'lucide-react';

const STATUS_COLORS = ['#059669', '#2563eb', '#d97706'];

const AnalyticsReports = () => {
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/admin/analytics?days=${days}`);
        setData(res.data);
      } catch (err) {
        console.error('Analytics fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [days]);

  return (
    <AdminLayout
      title="Analytics & Reports"
      subtitle="Team-wise performance, student learning consistency, and technology trends"
    >
      {/* Period Switcher (Weekly vs Monthly) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <TrendingUp className="w-4 h-4 text-blue-700" />
          <span>
            Total Submissions in Last {days} Days:{' '}
            <strong className="text-slate-900">{loading ? '—' : data?.totalReportsInRange}</strong>
          </span>
        </div>

        <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm self-start">
          <button
            onClick={() => setDays(7)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
              days === 7 ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Weekly (7 Days)
          </button>
          <button
            onClick={() => setDays(30)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
              days === 30 ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Monthly (30 Days)
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-sm text-slate-500">
          Generating analytics...
        </div>
      ) : (
        <>
          {/* Row 1: Submission Trend + Work Status Pie */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-1">
                {days === 7 ? 'Weekly' : 'Monthly'} Submission Trend
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Daily count of student learning logs submitted
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.dailyTrend || []}>
                    <defs>
                      <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="submissions"
                      name="Reports"
                      stroke="#1d4ed8"
                      strokeWidth={2.5}
                      fill="url(#blueGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-1">Work Status Split</h2>
              <p className="text-xs text-slate-500 mb-4">Task completion breakdown</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.statusStats || []}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={4}
                    >
                      {(data?.statusStats || []).map((_, idx) => (
                        <Cell key={idx} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 2: Team-wise Performance + Subject-wise Statistics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 className="w-4 h-4 text-blue-700" />
                <h2 className="text-base font-bold text-slate-900">Team-wise Performance</h2>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Total reports vs completed tasks per incubation team
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.teamPerformance || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="teamName" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="totalReports" name="Total Reports" fill="#1d4ed8" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="completedTasks" name="Completed" fill="#059669" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="w-4 h-4 text-indigo-700" />
                <h2 className="text-base font-bold text-slate-900">Top Subjects / Technologies</h2>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Most studied technologies across student logs
              </p>
              {!data?.subjectStats?.length ? (
                <div className="h-64 flex items-center justify-center text-sm text-slate-400">
                  No subject data recorded in this period.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.subjectStats} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="subject"
                        width={110}
                        tick={{ fontSize: 11, fill: '#334155' }}
                      />
                      <Tooltip />
                      <Bar dataKey="count" name="Logs" fill="#4f46e5" radius={[0, 5, 5, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Student-wise Learning Activity Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-700" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Student-wise Learning Activity
                </h2>
                <p className="text-xs text-slate-500">
                  Individual submission count and consistency over the last {days} days
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                    <th className="py-3 px-5">Register No</th>
                    <th className="py-3 px-5">Student Name</th>
                    <th className="py-3 px-5">Team</th>
                    <th className="py-3 px-5">Focus Subjects</th>
                    <th className="py-3 px-5">Reports ({days}d)</th>
                    <th className="py-3 px-5">Consistency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {(data?.studentPerformance || []).map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-5 font-mono font-semibold text-slate-800">
                        {s.registerNumber}
                      </td>
                      <td className="py-3 px-5 font-semibold text-slate-900">{s.name}</td>
                      <td className="py-3 px-5">
                        <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
                          {s.teamName}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-xs text-slate-600 max-w-xs truncate">
                        {s.recentSubjects}
                      </td>
                      <td className="py-3 px-5 font-semibold text-slate-800">
                        {s.reportsCount} / {days}
                      </td>
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full"
                              style={{ width: `${s.consistency}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700">
                            {s.consistency}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AnalyticsReports;
