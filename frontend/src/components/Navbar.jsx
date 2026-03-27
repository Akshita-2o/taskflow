import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow">
      <h1
        className="text-xl font-bold cursor-pointer"
        onClick={() => navigate('/dashboard')}
      >
        TaskFlow
      </h1>
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-sm hover:underline"
        >
          Dashboard
        </button>
        <button
          onClick={() => navigate('/tasks/new')}
          className="bg-white text-blue-600 px-3 py-1 rounded text-sm font-medium hover:bg-gray-100"
        >
          + New Task
        </button>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => navigate('/users')}
            className="text-sm hover:underline"
          >
            Manage Users
          </button>
        )}
        <span className="text-sm border-l border-blue-400 pl-4">{user?.name}</span>
        <button
          onClick={handleLogout}
          className="text-sm bg-blue-700 px-3 py-1 rounded hover:bg-blue-800"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}