import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TaskForm from './pages/TaskForm';
import Users from './pages/Users';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={
        <PrivateRoute><Dashboard /></PrivateRoute>
      } />
      <Route path="/tasks/new" element={
        <PrivateRoute><TaskForm /></PrivateRoute>
      } />
      <Route path="/tasks/:id/edit" element={
        <PrivateRoute><TaskForm /></PrivateRoute>
      } />
      <Route path="/users" element={
        <AdminRoute><Users /></AdminRoute>
      } />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}
