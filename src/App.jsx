import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import AppLayout from './Layout/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BookmarkPage from './pages/BookmarkPage';
import CategoriesPage from './pages/CategoriesPage';
import NotesPage from './pages/NotesPage';
import { useAuth } from './context/AuthContext';
import './App.css';


function ProtectedRoutes() {
  const { token } = useAuth();
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}


function PublicRoute({ children }) {
  const { token } = useAuth();
  return token ? <Navigate to="/bookmarks" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      <Route element={<ProtectedRoutes />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/bookmarks" replace />} />
          <Route path="/bookmarks" element={<BookmarkPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/notes" element={<NotesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}