import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem('linkvault-theme');
    return savedTheme ? savedTheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const displayName =
    user?.firstName ||
    user?.first_name ||
    user?.email ||
    user?.user?.email ||
    user?.data?.email ||
    'user';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    localStorage.setItem('linkvault-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-4 px-3 py-2 sm:min-h-20 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center justify-between gap-3 sm:flex-none sm:justify-start sm:gap-6">
          <NavLink
            to="/"
            className="flex shrink-0 items-center gap-2 rounded-xl py-1 text-lg font-bold text-slate-700 transition-colors hover:text-indigo-600"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-400 text-white shadow-lg shadow-indigo-200 sm:h-10 sm:w-10">
              L
            </span>
            <span>LinkVault</span>
          </NavLink>
        </div>

          <nav className="order-3 -mx-1 flex w-full items-center gap-1 overflow-x-auto pb-1 sm:order-none sm:mx-0 sm:w-auto sm:gap-2 sm:pb-0">
            <NavLink
              to="/bookmarks"
              className={({ isActive }) =>
                isActive
                  ? 'shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-slate-300 transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm'
                  : 'shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm'
              }
            >
              Bookmarks
            </NavLink>

            <NavLink
              to="/categories"
              className={({ isActive }) =>
                isActive
                  ? 'shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-slate-300 transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm'
                  : 'shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm'
              }
            >
              Categories
            </NavLink>

            <NavLink
              to="/notes"
              className={({ isActive }) =>
                isActive
                  ? 'shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-slate-300 transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm'
                  : 'shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm'
              }
            >
              Notes
            </NavLink>
          </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsDark((current) => !current)}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600 sm:h-10 sm:w-10"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {token || user ? (
            <>
              <span className="hidden max-w-40 truncate rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-medium text-slate-700 md:inline-block">
                Hello, {displayName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-semibold text-red-600 shadow-sm transition-all hover:border-red-300 hover:bg-red-600 hover:text-white sm:px-4 sm:py-2.5 sm:text-sm"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M10 17l5-5-5-5" />
                  <path d="M15 12H3" />
                  <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
                </svg>
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
            </>
          )}
        </div>
      </div>
    </header>
  );
}