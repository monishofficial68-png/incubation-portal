import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import {
  Plus,
  Users,
  Pencil,
  Trash2,
  Eye,
  X,
  UserCheck,
  AlertCircle,
  FolderKanban,
} from 'lucide-react';

const TeamManagement = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add/Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [formData, setFormData] = useState({ name: '', mentorName: '', description: '' });
  const [saving, setSaving] = useState(false);

  // View Members Modal State
  const [viewingTeam, setViewingTeam] = useState(null);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/teams');
      setTeams(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load teams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const openAddModal = () => {
    setEditingTeam(null);
    setFormData({ name: '', mentorName: '', description: '' });
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name,
      mentorName: team.mentorName || '',
      description: team.description || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSaveTeam = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (editingTeam) {
        await API.put(`/teams/${editingTeam._id}`, formData);
      } else {
        await API.post('/teams', formData);
      }
      setModalOpen(false);
      fetchTeams();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving team');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTeam = async (team) => {
    if (!window.confirm(`Delete team "${team.name}"?`)) return;
    try {
      await API.delete(`/teams/${team._id}`);
      fetchTeams();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete team');
    }
  };

  return (
    <AdminLayout
      title="Team Management"
      subtitle="Manage incubation teams, mentors, and assigned student members"
    >
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 text-blue-700 px-3.5 py-1.5 rounded-xl text-sm font-semibold">
            Total Teams: {teams.length}
          </div>
          <div className="bg-slate-200/70 text-slate-700 px-3.5 py-1.5 rounded-xl text-sm font-medium">
            Total Members: {teams.reduce((sum, t) => sum + (t.studentCount || 0), 0)}
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add New Team
        </button>
      </div>

      {/* Teams Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-500 text-sm">Loading teams...</div>
      ) : teams.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">No Incubation Teams Yet</h3>
          <p className="text-sm text-slate-500 mt-1 mb-4">
            Create your 5–6 incubation teams first before adding students.
          </p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl"
          >
            <Plus className="w-4 h-4" /> Create First Team
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teams.map((team) => (
            <div
              key={team._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-base">
                    {team.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    {team.studentCount} Students
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{team.name}</h3>
                {team.mentorName && (
                  <p className="text-xs font-medium text-blue-700 mt-1 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" /> Mentor: {team.mentorName}
                  </p>
                )}
                <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                  {team.description || 'No project description provided.'}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setViewingTeam(team)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition"
                >
                  <Eye className="w-3.5 h-3.5" /> View Members
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(team)}
                    title="Edit Team"
                    className="p-2 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteTeam(team)}
                    title="Delete Team"
                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Team Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingTeam ? 'Edit Incubation Team' : 'Add New Incubation Team'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 text-red-700 text-xs px-3 py-2.5 rounded-xl mb-4">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveTeam} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Team Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Team Alpha - AI & IoT"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Faculty / Industry Mentor
                </label>
                <input
                  type="text"
                  value={formData.mentorName}
                  onChange={(e) => setFormData({ ...formData, mentorName: e.target.value })}
                  placeholder="e.g., Dr. R. Karthik"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Domain / Project Description
                </label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief focus area of the team..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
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
                  {saving ? 'Saving...' : editingTeam ? 'Update Team' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Team Members Modal */}
      {viewingTeam && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{viewingTeam.name}</h2>
                <p className="text-xs text-slate-500">
                  {viewingTeam.studentCount} Assigned Student(s)
                </p>
              </div>
              <button
                onClick={() => setViewingTeam(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {viewingTeam.members?.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No students assigned to this team yet. Add students from Student Management.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {viewingTeam.members.map((m) => (
                  <div key={m._id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{m.name}</p>
                      <p className="text-xs text-slate-500">
                        {m.degree} {m.department} • {m.yearOfStudy}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                      {m.registerNumber}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default TeamManagement;
