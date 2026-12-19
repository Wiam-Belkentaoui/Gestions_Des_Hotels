import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { MaisonAtlasLogo } from '../components/MaisonAtlasLogo';
import type { Role } from '../types';

export function AuthPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [role, setRole] = useState<Role>('CLIENT');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await authApi.login({ email, password })
          : await authApi.register({ email, password, firstName, lastName, phone, city, role });
      setSession(res.token, res.user);
      navigate(res.user.role === 'HOTELIER' ? '/hotelier' : '/client');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Authentification échouée. Vérifiez vos identifiants.');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (demoEmail: string, demoPassword: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-white text-black">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#0B1F44] px-6 py-7 text-white text-center flex flex-col items-center">
          <MaisonAtlasLogo variant="light" />
          <h1 className="font-serif-display text-xl font-semibold mt-4">
            {mode === 'login' ? 'Connexion à votre espace' : 'Créer un compte'}
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Accédez à vos réservations ou gérez vos établissements hôteliers
          </p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-5 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                mode === 'login' ? 'bg-white text-atlas-navy shadow-sm font-semibold' : 'text-slate-600'
              }`}
            >
              <LogIn className="w-4 h-4" /> Connexion
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                mode === 'register' ? 'bg-white text-atlas-navy shadow-sm font-semibold' : 'text-slate-600'
              }`}
            >
              <UserPlus className="w-4 h-4" /> Inscription
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Prénom"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                  <input
                    required
                    placeholder="Nom"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Téléphone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                  <input
                    placeholder="Ville"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Type de compte</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as Role)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-600 outline-none"
                  >
                    <option value="CLIENT">Client (voyageur)</option>
                    <option value="HOTELIER">Hôtelier (gérant d'hôtel)</option>
                  </select>
                </div>
              </>
            )}

            <input
              type="email"
              required
              placeholder="Adresse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
            />

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-atlas-navy hover:bg-atlas-gold hover:text-atlas-navy text-white font-semibold text-xs uppercase tracking-[0.16em] shadow transition disabled:opacity-50"
            >
              {loading ? 'Veuillez patienter...' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold text-center mb-2.5">
              Comptes de démonstration
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickFill('client@atlasstay.ma', 'Client123!')}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-blue-50 hover:border-blue-300 text-xs font-medium text-slate-700 transition"
              >
                Client démo
              </button>
              <button
                type="button"
                onClick={() => quickFill('hotelier@atlasstay.ma', 'Hotelier123!')}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-orange-50 hover:border-orange-300 text-xs font-medium text-slate-700 transition"
              >
                Hôtelier démo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
