import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentAPI from '../../services/studentApi';
import StudentLayout from '../../components/StudentLayout';
import {
  Send,
  Save,
  AlertCircle,
  CheckCircle2,
  Lock,
} from 'lucide-react';

const DailyReportForm = () => {
  const navigate = useNavigate();
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [draftSavedMsg, setDraftSavedMsg] = useState('');

  // Auto-fetched metadata
  const [meta, setMeta] = useState({
    date: '',
    registerNumber: '',
    studentName: '',
    teamName: '',
    alreadyLocked: false,
  });

  // Editable form fields
  const [formData, setFormData] = useState({
    subject: '',
    topicsLearned: '',
    activities: '',
    practicalWork: '',
    challenges: '',
    tomorrowPlan: '',
    status: 'In Progress',
  });

  useEffect(() => {
    const initForm = async () => {
      try {
        setLoadingProfile(true);
        const { data } = await StudentAPI.get('/me');
        const { student, today, hasSubmittedToday, todayReport } = data;
        const locked = hasSubmittedToday && !student.allowResubmit;

        setMeta({
          date: today,
          registerNumber: student.registerNumber,
          studentName: student.name,
          teamName: student.teamName,
          alreadyLocked: locked,
        });

        const draftKey = `draft_${student.id}_${today}`;
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
          setFormData(JSON.parse(savedDraft));
        } else if (todayReport) {
          setFormData({
            subject: todayReport.subject || '',
            topicsLearned: todayReport.topicsLearned || '',
            activities: todayReport.activities || '',
            practicalWork: todayReport.practicalWork || '',
            challenges: todayReport.challenges || '',
            tomorrowPlan: todayReport.tomorrowPlan || '',
            status: todayReport.status || 'In Progress',
          });
        }
      } catch (err) {
        setError('Failed to fetch your student profile from database.');
      } finally {
        setLoadingProfile(false);
      }
    };
    initForm();
  }, []);

  const handleSaveDraft = () => {
    const student = JSON.parse(localStorage.getItem('studentInfo') || '{}');
    const draftKey = `draft_${student.id}_${meta.date}`;
    localStorage.setItem(draftKey, JSON.stringify(formData));
    setDraftSavedMsg('Draft saved locally on this browser.');
    setTimeout(() => setDraftSavedMsg(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await StudentAPI.post('/reports', formData);
      const student = JSON.parse(localStorage.getItem('studentInfo') || '{}');
      localStorage.removeItem(`draft_${student.id}_${meta.date}`);

      navigate('/student/success', {
        state: {
          report: data.report,
          studentName: meta.studentName,
          registerNumber: meta.registerNumber,
          teamName: meta.teamName,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Daily Activity Report</h1>
          <p className="text-sm text-slate-500 mt-1">
            Record today's technical learning, practical implementation, and next-day plan.
          </p>
        </div>

        {loadingProfile ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Fetching your details from database...
          </div>
        ) : meta.alreadyLocked ? (
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center shadow-sm">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Today's Report Already Submitted ({meta.date})
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
              Duplicate daily submissions are disabled. If you need to update today's log, ask
              your Incubation Coordinator to enable resubmission.
            </p>
            <button
              onClick={() => navigate('/student/my-reports')}
              className="mt-5 bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl"
            >
              View My Submitted Reports
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
          >
            {/* Auto-populated Read-only Student Details */}
            <div className="bg-slate-50 border-b border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400">
                  1. Date (Auto)
                </label>
                <input
                  type="text"
                  readOnly
                  value={meta.date}
                  className="mt-1 w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-semibold text-slate-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400">
                  2. Register Number
                </label>
                <input
                  type="text"
                  readOnly
                  value={meta.registerNumber}
                  className="mt-1 w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-semibold text-slate-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400">
                  3. Student Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={meta.studentName}
                  className="mt-1 w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400">
                  4. Team Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={meta.teamName}
                  className="mt-1 w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-700"
                />
              </div>
            </div>

            {/* Form Fields */}
            <div className="p-6 lg:p-8 space-y-5">
              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-xl">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {draftSavedMsg && (
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs px-4 py-3 rounded-xl">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{draftSavedMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    5. Subject / Technology Studied *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g., React.js & REST API Integration"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    11. Work Status *
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  6. Topics Learned Today *
                </label>
                <input
                  type="text"
                  required
                  value={formData.topicsLearned}
                  onChange={(e) => setFormData({ ...formData, topicsLearned: e.target.value })}
                  placeholder="e.g., JWT Authentication, Axios Interceptors, Protected Routes"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  7. Detailed Description of Today's Activities *
                </label>
                <textarea
                  rows="3"
                  required
                  value={formData.activities}
                  onChange={(e) => setFormData({ ...formData, activities: e.target.value })}
                  placeholder="Describe what you studied, researched, or collaborated on today..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  8. Practical Work / Tasks Completed *
                </label>
                <textarea
                  rows="3"
                  required
                  value={formData.practicalWork}
                  onChange={(e) => setFormData({ ...formData, practicalWork: e.target.value })}
                  placeholder="List modules built, code written, endpoints tested, or prototypes created..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    9. Challenges Faced
                  </label>
                  <textarea
                    rows="2"
                    value={formData.challenges}
                    onChange={(e) => setFormData({ ...formData, challenges: e.target.value })}
                    placeholder="Any bugs, blockers, or concepts needing clarity..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    10. Tomorrow's Learning Plan *
                  </label>
                  <textarea
                    rows="2"
                    required
                    value={formData.tomorrowPlan}
                    onChange={(e) => setFormData({ ...formData, tomorrowPlan: e.target.value })}
                    placeholder="Next milestone or topic scheduled for tomorrow..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                >
                  <Save className="w-4 h-4" /> Save Draft
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow-sm transition"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting Report...' : 'Submit Report'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </StudentLayout>
  );
};

export default DailyReportForm;
