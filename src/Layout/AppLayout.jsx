import { Outlet } from 'react-router-dom';
import Header from '../components/Header';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-0 py-0">
        <Outlet />
      </main>
    </div>
  );
}