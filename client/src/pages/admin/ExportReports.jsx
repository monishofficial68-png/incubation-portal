import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import API from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import { FileSpreadsheet, FileText, Filter, Download } from 'lucide-react';

const getTodayStr = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().split('T')[0];
};

const ExportReports = () => {
  const [exportScope, setExportScope] = useState('ALL'); // 'ALL' | 'TEAM' | 'STUDENT'
  const [teams, setTeams] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(getTodayStr());

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [tRes, sRes] = await Promise.all([API.get('/teams'), API.get('/students')]);
        setTeams(tRes.data);
        setStudents(sRes.data);
        if (tRes.data[0]) setSelectedTeam(tRes.data[0]._id);
        if (sRes.data[0]) setSelectedStudent(sRes.data[0]._id);
      } catch (err) {
        console.error(err);
      }
    };
    loadOptions();
  }, []);

  const fetchFilteredRecords = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (exportScope === 'TEAM' && selectedTeam) params.append('teamId', selectedTeam);
      if (exportScope === 'STUDENT' && selectedStudent) params.append('studentId', selectedStudent);

      const { data } = await API.get(`/admin/export-data?${params.toString()}`);
      setRecords(data);
    } catch (err) {
      console.error('Export query failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredRecords();
  }, [exportScope, selectedTeam, selectedStudent, startDate, endDate]);

  // Export to Excel (.xlsx)
  const handleExportExcel = () => {
    if (records.length === 0) return alert('No reports available for the selected filters.');

    const formatted = records.map((r, idx) => ({
      'S.No': idx + 1,
      Date: r.date,
      'Register Number': r.studentId?.registerNumber || '',
      'Student Name': r.studentId?.name || '',
      Department: `${r.studentId?.degree || ''} ${r.studentId?.department || ''}`.trim(),
      Team: r.teamId?.name || '',
      'Subject / Technology': r.subject,
      'Topics Learned': r.topicsLearned,
      'Daily Activities': r.activities,
      'Practical Work': r.practicalWork,
      'Challenges Faced': r.challenges,
      "Tomorrow's Plan": r.tomorrowPlan,
      Status: r.status,
    }));

    const ws = XLSX.utils.json_to_sheet(formatted);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'DailyReports');
    XLSX.writeFile(wb, `Incubation_Reports_${exportScope}_${endDate || 'All'}.xlsx`);
  };

  // Export to PDF (.pdf)
  const handleExportPDF = () => {
    if (records.length === 0) return alert('No reports available for the selected filters.');

    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(15);
    doc.setTextColor(15, 23, 42);
    doc.text('Incubation Centre - Daily Activity Reports', 14, 16);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Scope: ${exportScope} | Date Range: ${startDate || 'Beginning'} to ${endDate || 'Today'} | Total Records: ${records.length}`,
      14,
      22
    );

    const tableRows = records.map((r, i) => [
      i + 1,
      r.date,
      r.studentId?.registerNumber || '',
      r.studentId?.name || '',
      r.teamId?.name || '',
      r.subject,
      r.topicsLearned,
      r.practicalWork,
      r.status,
    ]);

    autoTable(doc, {
      startY: 28,
      head: [['#', 'Date', 'Reg No', 'Student', 'Team', 'Subject', 'Topics Learned', 'Practical Work', 'Status']],
      body: tableRows,
      styles: { fontSize: 8, cellPadding: 2.5 },
      headStyles: { fillColor: [29, 78, 216], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    doc.save(`Incubation_Reports_${exportScope}_${endDate || 'All'}.pdf`);
  };

  return (
    <AdminLayout
      title="Export Reports"
      subtitle="Generate downloadable Excel spreadsheets and formatted PDF documents"
    >
      {/* Configuration Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-4">
          <Filter className="w-4 h-4 text-blue-700" />
          <span>1. Select Report Scope & Date Range</span>
        </div>

        {/* Scope Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {[
            { id: 'ALL', label: 'All Teams (Date Range)' },
            { id: 'TEAM', label: 'Team-wise Report' },
            { id: 'STUDENT', label: 'Individual Student Report' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setExportScope(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                exportScope === tab.id
                  ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Filter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {exportScope === 'TEAM' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Select Team
              </label>
              <select
                value={selectedTeam}
                onChange={(e) => setSelectedTeam(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              >
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {exportScope === 'STUDENT' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Select Student
              </label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              >
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.registerNumber} — {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              From Date (Optional)
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>
        </div>

        {/* Download Buttons */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-slate-600">
            Ready to export:{' '}
            <strong className="text-slate-900">{loading ? '...' : records.length} record(s)</strong>
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleExportExcel}
              disabled={loading || records.length === 0}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export Excel (.xlsx)
            </button>

            <button
              onClick={handleExportPDF}
              disabled={loading || records.length === 0}
              className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition"
            >
              <FileText className="w-4 h-4" />
              Export PDF (.pdf)
            </button>
          </div>
        </div>
      </div>

      {/* Preview Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-3.5 border-b border-slate-100 flex items-center gap-2">
          <Download className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Export Data Preview
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading preview...</div>
        ) : records.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No daily reports match the selected date range or filter.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase sticky top-0">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Reg No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Team</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r._id}>
                    <td className="py-2.5 px-4 font-mono">{r.date}</td>
                    <td className="py-2.5 px-4 font-mono font-semibold">
                      {r.studentId?.registerNumber}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{r.studentId?.name}</td>
                    <td className="py-2.5 px-4 text-blue-700 font-medium">{r.teamId?.name}</td>
                    <td className="py-2.5 px-4 text-slate-700">{r.subject}</td>
                    <td className="py-2.5 px-4 font-semibold">{r.status}</td>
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

export default ExportReports;
