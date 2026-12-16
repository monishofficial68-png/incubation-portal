import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import StudentLayout from '../../components/StudentLayout';
import { CheckCircle2, ArrowRight, FileText } from 'lucide-react';

const SubmissionSuccess = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  const report = state?.report;
  const studentName = state?.studentName || 'Student';
  const registerNumber = state?.registerNumber || '';
  const teamName = state?.teamName || '';

  return (
    <StudentLayout>
      <div className="max-w-lg mx-auto py-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-md">
          {/* Animated Success Badge */}
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900">
            Report Submitted Successfully!
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Thank you, <strong className="text-slate-800">{studentName}</strong>. Your daily
            learning activity log has been recorded in the incubation database.
          </p>

          <div className="mt-6 bg-slate-50 rounded-xl p-4 border border-slate-200/80 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Submission Date:</span>
              <span className="font-mono font-bold text-slate-900">
                {report?.date || new Date().toISOString().split('T')[0]}
              </span>
            </div>
            {registerNumber && (
              <div className="flex justify-between">
                <span className="text-slate-500">Register Number:</span>
                <span className="font-mono font-semibold text-slate-800">{registerNumber}</span>
              </div>
            )}
            {teamName && (
              <div className="flex justify-between">
                <span className="text-slate-500">Incubation Team:</span>
                <span className="font-semibold text-blue-700">{teamName}</span>
              </div>
            )}
            {report?.subject && (
              <div className="flex justify-between">
                <span className="text-slate-500">Subject Logged:</span>
                <span className="font-semibold text-slate-800">{report.subject}</span>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/student/dashboard')}
              className="inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition"
            >
              Return to Dashboard <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/student/my-reports')}
              className="inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              <FileText className="w-4 h-4" /> View My Reports
            </button>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default SubmissionSuccess;
