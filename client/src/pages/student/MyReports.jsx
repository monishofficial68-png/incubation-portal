import React, { useEffect, useState } from 'react';
import StudentAPI from '../../services/studentApi';
import StudentLayout from '../../components/StudentLayout';
import { Calendar, Eye, X, BookOpen, RotateCcw } from 'lucide-react';

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  const fetchMyReports = async () => {
    try {
      setLoading(true);
      const query = dateFilter ? `?date=${dateFilter}` : '';
      const { data } = await StudentAPI.get(`/my-reports${query}`);
      setReports(data);
    } catch (err) {
      console.error('Failed to load personal reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, [dateFilter]);

  return (
    <StudentLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Reports</h1>
          <p className="text-sm text-slate-500">
            Your private daily submission history ({reports.length} report(s))
          </p>
        </div>

        {/* Date-wise Filter */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-sm">
            <Calendar className="w-4 h-4 text-blue-600" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="text-sm text-slate-800 focus:outline-none"
            />
          </div>
          {dateFilter && (
            <button
              onClick={() => setDateFilter('')}
              title="Clear Date Filter"
              className="p-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Loading your reports...</div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800">No Reports Found</h3>
            <p className="text-sm text-slate-500 mt-1">
              {dateFilter
                ? `No report submitted on ${dateFilter}.`
                : 'You have not submitted any daily reports yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5">Subject / Technology</th>
                  <th className="py-3.5 px-5">Topics Learned</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reports.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-700">
                      {r.date}
                    </td>
                    <td className="py-3.5 px-5 font-bold text-slate-900">{r.subject}</td>
                    <td className="py-3.5 px-5 text-slate-600 max-w-xs truncate">
                      {r.topicsLearned}
                    </td>
                    <td className="py-3.5 px-5">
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
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => setSelectedReport(r)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Previous Report Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-mono text-blue-700 font-bold">
                  Date: {selectedReport.date}
                </p>
                <h2 className="text-lg font-bold text-slate-900">{selectedReport.subject}</h2>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Topics Learned</p>
                <p className="text-slate-800 mt-0.5">{selectedReport.topicsLearned}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Daily Activities</p>
                <p className="text-slate-800 mt-0.5 whitespace-pre-line">
                  {selectedReport.activities}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Practical Work</p>
                <p className="text-slate-800 mt-0.5 whitespace-pre-line">
                  {selectedReport.practicalWork}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="bg-amber-50/60 p-3 rounded-xl">
                  <p className="text-xs font-bold uppercase text-amber-700">Challenges</p>
                  <p className="text-xs text-slate-700 mt-1">{selectedReport.challenges}</p>
                </div>
                <div className="bg-emerald-50/60 p-3 rounded-xl">
                  <p className="text-xs font-bold uppercase text-emerald-700">Tomorrow's Plan</p>
                  <p className="text-xs text-slate-700 mt-1">{selectedReport.tomorrowPlan}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
};

export default MyReports;
