import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, UserCircle2, LayoutDashboard, CalendarCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MaisonAtlasLogo } from './MaisonAtlasLogo';

export function Navbar() {
  const { user, unreadCount, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) =>
    location.pathname === path
      ? 'text-[#B89425] font-semibold border-b-2 border-[#D4AF37] pb-0.5'
      : 'text-black hover:text-[#B89425] font-medium';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="shrink-0 py-1 hover:opacity-90 transition">
          <MaisonAtlasLogo variant="dark" compact />
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-7 text-[13px] tracking-wide">
          <Link to="/" className={`transition ${isActive('/')}`}>
            Accueil
          </Link>
          <Link to="/hotels" className={`transition ${isActive('/hotels')}`}>
            Nos Hôtels
          </Link>
          <a href="/#offres" className="text-black hover:text-[#B89425] font-medium transition">
            Offres
          </a>
          <a href="/#experiences" className="text-black hover:text-[#B89425] font-medium transition">
            Expériences
          </a>
          {user && (
            <Link to="/client" className={`flex items-center gap-1.5 transition ${isActive('/client')}`}>
              <CalendarCheck className="w-3.5 h-3.5" />
              Mon Espace
            </Link>
          )}
          {user && (user.role === 'HOTELIER' || user.role === 'ADMIN') && (
            <Link to="/hotelier" className={`flex items-center gap-1.5 transition ${isActive('/hotelier')}`}>
              <LayoutDashboard className="w-3.5 h-3.5" />
              Hôtelier
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/client?tab=notifications"
                className="relative p-2 rounded-full text-black hover:text-[#B89425] hover:bg-slate-100 transition"
                title="Mes notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D4AF37] text-black text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to={user.role === 'HOTELIER' ? '/hotelier' : '/client'}
                className="hidden sm:flex items-center gap-2 text-xs text-black hover:text-[#B89425] transition"
              >
                <UserCircle2 className="w-4 h-4 text-[#B89425]" />
                <span className="font-semibold">{user.firstName}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full text-slate-700 hover:text-red-600 hover:bg-red-50 transition"
                title="Déconnexion"
              >
                <LogOut className="w-4 h-4" />
              </button>
              <Link
                to="/hotels"
                className="hidden sm:inline-flex px-4 py-2 rounded-md bg-[#0B1F44] hover:bg-[#D4AF37] text-white hover:text-black text-xs font-semibold uppercase tracking-wider transition shadow-sm"
              >
                Réserver
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/auth"
                className="text-xs font-semibold text-black hover:text-[#B89425] transition px-2.5 py-1.5"
              >
                Connexion
              </Link>
              <Link
                to="/hotels"
                className="px-4 py-2 rounded-md bg-[#0B1F44] hover:bg-[#D4AF37] text-white hover:text-black text-xs font-semibold uppercase tracking-wider transition shadow-sm"
              >
                Réserver
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
