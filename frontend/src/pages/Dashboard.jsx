import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = {
  TODO: 'bg-gray-100 text-gray-700',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-700',
  DONE: 'bg-green-100 text-green-700',
};

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/api/tasks', { params });
      setTasks(res.data);
      setFiltered(res.data);
    } catch (err) {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [statusFilter]);

  useEffect(() => {
    const q = search.toLowerCase();
    if (!q) {
      setFiltered(tasks);
      return;
    }
    setFiltered(tasks.filter((task) =>
      task.title.toLowerCase().includes(q) ||
      (task.description && task.description.toLowerCase().includes(q)) ||
      (task.assignedTo && task.assignedTo.name.toLowerCase().includes(q)) ||
      (task.createdBy && task.createdBy.name.toLowerCase().includes(q))
    ));
  }, [search, tasks]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete('/api/tasks/' + id);
      fetchTasks();
    } catch (err) {
      alert('You are not allowed to delete this task');
    }
  };

  const canEditOrDelete = (task) => {
    if (user?.role === 'ADMIN') return true;
    if (task.createdBy?.email === user?.email) return true;
    if (task.assignedTo?.email === user?.email) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Task Dashboard</h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Search by title, description, assigned to, or created by..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-300 rounded px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {error && <div className="bg-red-100 text-red-600 p-3 rounded mb-4">{error}</div>}

        {loading ? (
          <div className="text-center py-10 text-gray-500">Loading tasks...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            No tasks found.
            {!search && (
              <button onClick={() => navigate('/tasks/new')} className="ml-2 text-blue-600 hover:underline">
                Create one?
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map((task) => (
              <div key={task.id} className="bg-white rounded-lg shadow p-5 flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-800 text-lg">{task.title}</h3>
                  {task.description && (
                    <p className="text-gray-500 text-sm mt-1">{task.description}</p>
                  )}
                  <div className="flex gap-3 mt-3 text-sm flex-wrap">
                    <span className={STATUS_COLORS[task.status] + ' px-2 py-1 rounded-full text-xs font-medium'}>
                      {task.status.replace('_', ' ')}
                    </span>
                    {task.assignedTo && (
                      <span className="text-gray-500">Assigned to: {task.assignedTo.name}</span>
                    )}
                    {task.createdBy && (
                      <span className="text-gray-400">By: {task.createdBy.name}</span>
                    )}
                  </div>
                </div>
                {canEditOrDelete(task) && (
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => navigate('/tasks/' + task.id + '/edit')}
                      className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="text-sm bg-red-50 text-red-600 px-3 py-1 rounded hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}