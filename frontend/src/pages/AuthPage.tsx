import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, MailCheck, RefreshCw, UserPlus } from 'lucide-react';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { MaisonAtlasLogo } from '../components/MaisonAtlasLogo';
import type { Role } from '../types';

type AuthMode = 'login' | 'register' | 'verify' | 'forgot';

export function AuthPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [role, setRole] = useState<Role>('CLIENT');

  // Verification / reset state
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetRequested, setResetRequested] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const clearFeedback = () => {
    setError('');
    setInfoMsg('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      setSession(res.token, res.user);
      navigate(res.user.role === 'HOTELIER' ? '/hotelier' : '/client');
    } catch (err: any) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.message || 'Authentification échouée. Vérifiez vos identifiants.';
      if (status === 403 && msg.includes('EMAIL_NOT_VERIFIED')) {
        setMode('verify');
        setInfoMsg('Votre adresse email n’est pas encore confirmée. Saisissez le code reçu ou renvoyez-en un.');
        setDevCode(null);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const res = await authApi.register({ email, password, firstName, lastName, phone, city, role });
      setMode('verify');
      setCode('');
      setInfoMsg(res.message);
      setDevCode(res.devVerificationCode || null);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erreur lors de la création du compte.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const res = await authApi.verifyEmail({ email, code: code.trim() });
      setSession(res.token, res.user);
      navigate(res.user.role === 'HOTELIER' ? '/hotelier' : '/client');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Code de confirmation invalide ou expiré.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    clearFeedback();
    setLoading(true);
    try {
      const res = await authApi.resendVerification(email);
      setInfoMsg(res.message);
      setDevCode(res.devVerificationCode || null);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Impossible de renvoyer le code.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      if (!resetRequested) {
        const res = await authApi.forgotPassword(email);
        setResetRequested(true);
        setInfoMsg(res.message);
        setDevCode(res.devVerificationCode || null);
      } else {
        await authApi.resetPassword({ email, code: code.trim(), newPassword });
        setMode('login');
        setResetRequested(false);
        setCode('');
        setNewPassword('');
        setDevCode(null);
        setInfoMsg('Mot de passe réinitialisé avec succès ! Vous pouvez vous connecter.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erreur lors de la réinitialisation.');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (demoEmail: string, demoPassword: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setDevCode(null);
    clearFeedback();
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-white text-black">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#0B1F44] px-6 py-7 text-white text-center flex flex-col items-center">
          <MaisonAtlasLogo variant="light" />
          <h1 className="font-serif-display text-xl font-semibold mt-4">
            {mode === 'login' && 'Connexion à votre espace'}
            {mode === 'register' && 'Créer un compte'}
            {mode === 'verify' && 'Confirmez votre email'}
            {mode === 'forgot' && 'Mot de passe oublié'}
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            {mode === 'verify'
              ? 'Saisissez le code à 6 chiffres envoyé par email'
              : mode === 'forgot'
              ? 'Réinitialisez votre accès par code de vérification email'
              : 'Accédez à vos réservations ou gérez vos établissements hôteliers'}
          </p>
        </div>

        <div className="p-6">
          {(mode === 'login' || mode === 'register') && (
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-5 text-sm font-medium">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  clearFeedback();
                }}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                  mode === 'login' ? 'bg-white text-[#0B1F44] shadow-sm font-semibold' : 'text-slate-600'
                }`}
              >
                <LogIn className="w-4 h-4" /> Connexion
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  clearFeedback();
                }}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                  mode === 'register' ? 'bg-white text-[#0B1F44] shadow-sm font-semibold' : 'text-slate-600'
                }`}
              >
                <UserPlus className="w-4 h-4" /> Inscription
              </button>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
              {infoMsg}
            </div>
          )}

          {devCode && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-[#D4AF37] text-[#0B1F44] text-xs text-center">
              <p className="font-semibold">Mode développement (SMTP non configuré)</p>
              <p className="mt-1">
                Votre code email :{' '}
                <span className="font-mono text-base font-extrabold tracking-widest text-[#B89425]">
                  {devCode}
                </span>
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <input
                type="email"
                required
                placeholder="Adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setResetRequested(false);
                    setCode('');
                    setDevCode(null);
                    clearFeedback();
                  }}
                  className="text-xs font-medium text-[#0B1F44] hover:text-[#B89425]"
                >
                  Mot de passe oublié ?
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-[#0B1F44] hover:bg-[#D4AF37] text-white hover:text-black font-semibold text-xs uppercase tracking-[0.16em] shadow transition disabled:opacity-50"
              >
                {loading ? 'Veuillez patienter...' : 'Se connecter'}
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Prénom"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
                />
                <input
                  required
                  placeholder="Nom"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Téléphone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
                />
                <input
                  placeholder="Ville"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">Type de compte</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-[#D4AF37] outline-none"
                >
                  <option value="CLIENT">Client (voyageur)</option>
                  <option value="HOTELIER">Hôtelier (gérant d&apos;hôtel)</option>
                </select>
              </div>
              <input
                type="email"
                required
                placeholder="Adresse email (pour confirmation)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Mot de passe (min. 6 caractères)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-[#0B1F44] hover:bg-[#D4AF37] text-white hover:text-black font-semibold text-xs uppercase tracking-[0.16em] shadow transition disabled:opacity-50"
              >
                {loading ? 'Création...' : 'Créer et recevoir le code email'}
              </button>
            </form>
          )}

          {mode === 'verify' && (
            <form onSubmit={handleVerifyEmail} className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <MailCheck className="w-4 h-4 text-[#B89425] shrink-0" />
                <span>
                  Email à confirmer : <strong className="text-black">{email}</strong>
                </span>
              </div>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="Code à 6 chiffres (ex: 123456)"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-center font-mono text-xl tracking-[0.4em] focus:ring-2 focus:ring-[#D4AF37] outline-none"
              />
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="w-full py-2.5 rounded-lg bg-[#0B1F44] hover:bg-[#D4AF37] text-white hover:text-black font-semibold text-xs uppercase tracking-[0.16em] shadow transition disabled:opacity-50"
              >
                {loading ? 'Vérification...' : 'Confirmer mon email'}
              </button>
              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={loading}
                  className="text-[#0B1F44] hover:text-[#B89425] font-medium flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Renvoyer le code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setDevCode(null);
                    clearFeedback();
                  }}
                  className="text-slate-500 hover:text-black"
                >
                  Retour connexion
                </button>
              </div>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <KeyRound className="w-4 h-4 text-[#B89425]" />
                <span>
                  {resetRequested
                    ? 'Saisissez le code reçu par email et votre nouveau mot de passe.'
                    : 'Indiquez votre adresse email pour recevoir un code de réinitialisation.'}
                </span>
              </div>
              <input
                type="email"
                required
                disabled={resetRequested}
                placeholder="Adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm disabled:bg-slate-100"
              />
              {resetRequested && (
                <>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="Code à 6 chiffres"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-center font-mono text-lg tracking-[0.35em]"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Nouveau mot de passe (min. 6 caractères)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-[#0B1F44] hover:bg-[#D4AF37] text-white hover:text-black font-semibold text-xs uppercase tracking-[0.16em] shadow transition disabled:opacity-50"
              >
                {loading
                  ? 'Veuillez patienter...'
                  : resetRequested
                  ? 'Réinitialiser le mot de passe'
                  : 'Envoyer le code email'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setResetRequested(false);
                  setDevCode(null);
                  clearFeedback();
                }}
                className="w-full text-xs text-slate-500 hover:text-black py-1"
              >
                ← Retour à la connexion
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold text-center mb-2.5">
              Comptes de démonstration (déjà vérifiés)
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
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-amber-50 hover:border-[#D4AF37] text-xs font-medium text-slate-700 transition"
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
