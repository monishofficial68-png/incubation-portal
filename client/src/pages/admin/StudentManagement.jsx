import React, { useEffect, useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import API from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import {
  UserPlus,
  Upload,
  Download,
  Search,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  RefreshCw,
  FileSpreadsheet,
} from 'lucide-react';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    registerNumber: '',
    name: '',
    department: '',
    degree: 'B.Sc',
    yearOfStudy: '3rd Year',
    teamId: '',
    password: '',
  });

  // Excel Import Modal State
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [excelRows, setExcelRows] = useState([]);
  const [importResult, setImportResult] = useState(null);
  const [importing, setImporting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsRes, teamsRes] = await Promise.all([
        API.get('/students'),
        API.get('/teams'),
      ]);
      setStudents(studentsRes.data);
      setTeams(teamsRes.data);
    } catch (err) {
      console.error('Error loading student data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.registerNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.department.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTeam =
        selectedTeam === 'ALL' || (s.teamId && s.teamId._id === selectedTeam);

      const matchesYear =
        selectedYear === 'ALL' || s.yearOfStudy === selectedYear;

      return matchesSearch && matchesTeam && matchesYear;
    });
  }, [students, searchQuery, selectedTeam, selectedYear]);

  // Open Add Modal
  const openAddModal = () => {
    setEditingStudent(null);
    setFormError('');
    setFormData({
      registerNumber: '',
      name: '',
      department: 'AI & ML',
      degree: 'B.Sc',
      yearOfStudy: '3rd Year',
      teamId: teams[0]?._id || '',
      password: '',
    });
    setModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (student) => {
    setEditingStudent(student);
    setFormError('');
    setFormData({
      registerNumber: student.registerNumber,
      name: student.name,
      department: student.department,
      degree: student.degree,
      yearOfStudy: student.yearOfStudy,
      teamId: student.teamId?._id || '',
      password: '',
    });
    setModalOpen(true);
  };

  // Save Single Student
  const handleSaveStudent = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    try {
      if (editingStudent) {
        await API.put(`/students/${editingStudent._id}`, formData);
      } else {
        await API.post('/students', formData);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save student');
    } finally {
      setSaving(false);
    }
  };

  // Toggle Resubmit Permission
  const handleToggleResubmit = async (student) => {
    try {
      const { data } = await API.patch(`/students/${student._id}/toggle-resubmit`);
      setStudents((prev) =>
        prev.map((s) =>
          s._id === student._id ? { ...s, allowResubmit: data.allowResubmit } : s
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update resubmit setting');
    }
  };

  // Delete Student
  const handleDeleteStudent = async (student) => {
    if (!window.confirm(`Delete student ${student.name} (${student.registerNumber})?`)) return;
    try {
      await API.delete(`/students/${student._id}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete student');
    }
  };

  // Download Sample Excel Template
  const handleDownloadTemplate = () => {
    const sampleTeamName = teams[0]?.name || 'Team Alpha';
    const sampleData = [
      {
        RegisterNumber: '23AIML001',
        Name: 'Arun Kumar',
        Department: 'AI & ML',
        Degree: 'B.Sc',
        YearOfStudy: '3rd Year',
        TeamName: sampleTeamName,
        Password: 'student123',
      },
      {
        RegisterNumber: '23AIML002',
        Name: 'Priya Dharshini',
        Department: 'Computer Science',
        Degree: 'B.Sc',
        YearOfStudy: '2nd Year',
        TeamName: sampleTeamName,
        Password: 'student123',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
    XLSX.writeFile(workbook, 'Incubation_Students_Template.xlsx');
  };

  // Parse Uploaded Excel File
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const rawJson = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

      // Normalize keys regardless of case/spaces
      const normalized = rawJson.map((row) => {
        const clean = {};
        Object.keys(row).forEach((k) => {
          clean[k.toLowerCase().replace(/\s+/g, '')] = row[k];
        });
        return {
          registerNumber: clean.registernumber || clean.regno || '',
          name: clean.name || clean.studentname || '',
          department: clean.department || clean.dept || '',
          degree: clean.degree || '',
          yearOfStudy: clean.yearofstudy || clean.year || '',
          teamName: clean.teamname || clean.team || '',
          password: clean.password || 'student123',
        };
      });

      setExcelRows(normalized);
    };
    reader.readAsArrayBuffer(file);
  };

  // Submit Bulk Import to Backend
  const handleBulkImportSubmit = async () => {
    if (excelRows.length === 0) return;
    setImporting(true);
    try {
      const { data } = await API.post('/students/bulk', { students: excelRows });
      setImportResult(data);
      fetchData();
    } catch (err) {
      setImportResult({
        insertedCount: 0,
        skippedCount: excelRows.length,
        errors: [err.response?.data?.message || 'Import failed'],
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <AdminLayout
      title="Student Management"
      subtitle="Enroll students, assign incubation teams, import via Excel, and control resubmissions"
    >
      {/* Warning if no teams exist */}
      {!loading && teams.length === 0 && (
        <div className="mb-6 flex items-center gap-3 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
          <span>
            No incubation teams found. Please create teams in <strong>Team Management</strong> before adding students.
          </span>
        </div>
      )}

      {/* Top Stats & Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="bg-blue-50 text-blue-700 px-3.5 py-1.5 rounded-xl text-sm font-semibold">
            Total Students: {students.length}
          </span>
          <span className="bg-emerald-50 text-emerald-700 px-3.5 py-1.5 rounded-xl text-sm font-medium">
            Resubmit Enabled: {students.filter((s) => s.allowResubmit).length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-sm font-medium px-3.5 py-2.5 rounded-xl transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Sample Excel
          </button>

          <button
            onClick={() => {
              setExcelRows([]);
              setImportResult(null);
              setImportModalOpen(true);
            }}
            disabled={teams.length === 0}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            <Upload className="w-4 h-4" />
            Import Excel
          </button>

          <button
            onClick={openAddModal}
            disabled={teams.length === 0}
            className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            <UserPlus className="w-4 h-4" />
            Add Student
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Register No, Name, Dept..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <select
          value={selectedTeam}
          onChange={(e) => setSelectedTeam(e.target.value)}
          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="ALL">All Incubation Teams</option>
          {teams.map((t) => (
            <option key={t._id} value={t._id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="ALL">All Years of Study</option>
          <option value="1st Year">1st Year</option>
          <option value="2nd Year">2nd Year</option>
          <option value="3rd Year">3rd Year</option>
          <option value="4th Year">4th Year</option>
        </select>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Loading students...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center">
            <GraduationCap className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800">No Students Found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Add students manually or upload an Excel file to populate your incubation teams.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Register No</th>
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4">Course & Year</th>
                  <th className="py-3.5 px-4">Assigned Team</th>
                  <th className="py-3.5 px-4">Allow Resubmit</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                      {s.registerNumber}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{s.name}</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {s.degree} {s.department}{' '}
                      <span className="text-xs text-slate-400">({s.yearOfStudy})</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700">
                        {s.teamId?.name || 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleResubmit(s)}
                        title="Permit student to submit again today"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                          s.allowResubmit
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" />
                        {s.allowResubmit ? 'Allowed' : 'Locked'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(s)}
                          title="Edit Student"
                          className="p-2 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(s)}
                          title="Delete Student"
                          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingStudent ? 'Edit Student Details' : 'Register New Student'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="flex items-center gap-2 bg-red-50 text-red-700 text-xs px-3 py-2.5 rounded-xl mb-4">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Register Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.registerNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, registerNumber: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g., 23AIML015"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Monish M"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Degree *
                  </label>
                  <select
                    value={formData.degree}
                    onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="B.Sc">B.Sc</option>
                    <option value="B.E">B.E</option>
                    <option value="B.Tech">B.Tech</option>
                    <option value="BCA">BCA</option>
                    <option value="M.Sc">M.Sc</option>
                    <option value="MCA">MCA</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g., AI & ML"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Year of Study *
                  </label>
                  <select
                    value={formData.yearOfStudy}
                    onChange={(e) => setFormData({ ...formData, yearOfStudy: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assign Incubation Team *
                </label>
                <select
                  required
                  value={formData.teamId}
                  onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="">-- Select Team --</option>
                  {teams.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {editingStudent
                    ? 'Reset Password (leave blank to keep existing)'
                    : 'Login Password (defaults to "student123" if blank)'}
                </label>
                <input
                  type="text"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={editingStudent ? '••••••••' : 'student123'}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-xl disabled:bg-blue-400"
                >
                  {saving ? 'Saving...' : editingStudent ? 'Update Student' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Excel Bulk Import Modal */}
      {importModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                <h2 className="text-lg font-bold text-slate-900">Import Students from Excel</h2>
              </div>
              <button
                onClick={() => setImportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Upload an <code>.xlsx</code> or <code>.csv</code> file with columns:{' '}
              <strong>RegisterNumber, Name, Department, Degree, YearOfStudy, TeamName, Password</strong>.
              TeamName must match an existing team exactly.
            </p>

            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 mb-4"
            />

            {excelRows.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Preview ({excelRows.length} rows detected):
                </p>
                <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-48">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="p-2">Reg No</th>
                        <th className="p-2">Name</th>
                        <th className="p-2">Course</th>
                        <th className="p-2">Team</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {excelRows.slice(0, 8).map((r, idx) => (
                        <tr key={idx}>
                          <td className="p-2 font-mono">{r.registerNumber}</td>
                          <td className="p-2">{r.name}</td>
                          <td className="p-2">
                            {r.degree} {r.department} ({r.yearOfStudy})
                          </td>
                          <td className="p-2 font-medium text-blue-700">{r.teamName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {importResult && (
              <div className="mb-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Successfully imported {importResult.insertedCount} student(s).</span>
                </div>
                {importResult.skippedCount > 0 && (
                  <div className="text-amber-700">
                    <p className="font-semibold">Skipped {importResult.skippedCount} row(s):</p>
                    <ul className="list-disc pl-5 mt-1 max-h-24 overflow-y-auto">
                      {importResult.errors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                type="button"
                disabled={excelRows.length === 0 || importing}
                onClick={handleBulkImportSubmit}
                className="px-5 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl"
              >
                {importing ? 'Importing...' : `Upload ${excelRows.length} Student(s)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default StudentManagement;
