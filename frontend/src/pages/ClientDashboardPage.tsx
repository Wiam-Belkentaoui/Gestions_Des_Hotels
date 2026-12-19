import { useEffect, useState } from 'react';
import { useSearchParams, Navigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  CheckCheck,
  Edit3,
  UserCircle2,
  XCircle,
  Save,
} from 'lucide-react';
import { clientApi, notificationApi, reservationApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { NotificationItem, Reservation } from '../types';

export function ClientDashboardPage() {
  const { user, updateUser, refreshUnreadCount } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'reservations';
  const [tab, setTab] = useState(initialTab);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Profile form
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || '');
  const [profileMsg, setProfileMsg] = useState('');

  // Edit reservation modal
  const [editing, setEditing] = useState<Reservation | null>(null);
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editGuests, setEditGuests] = useState(2);
  const [editNotes, setEditNotes] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setTab(t);
  }, [searchParams]);

  const loadAll = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [res, notif] = await Promise.all([
        reservationApi.getMine(),
        notificationApi.getMine(),
      ]);
      setReservations(res);
      setNotifications(notif);
      await refreshUnreadCount();
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [user?.id]);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const switchTab = (next: string) => {
    setTab(next);
    setSearchParams({ tab: next });
  };

  const handleCancelReservation = async (id: number) => {
    if (!window.confirm('Voulez-vous vraiment annuler cette réservation ?')) return;
    try {
      await reservationApi.cancel(id);
      await loadAll();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Erreur lors de l'annulation.");
    }
  };

  const openEditModal = (r: Reservation) => {
    setEditing(r);
    setEditCheckIn(r.checkInDate);
    setEditCheckOut(r.checkOutDate);
    setEditGuests(r.guests);
    setEditNotes(r.specialRequests || '');
  };

  const handleSaveReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await reservationApi.update(editing.id, {
        checkInDate: editCheckIn,
        checkOutDate: editCheckOut,
        guests: editGuests,
        specialRequests: editNotes || undefined,
      });
      setEditing(null);
      await loadAll();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Erreur lors de la modification.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      const updated = await clientApi.updateProfile({ firstName, lastName, phone, city });
      updateUser(updated);
      setProfileMsg('Profil mis à jour avec succès.');
    } catch {
      setProfileMsg('Erreur lors de la mise à jour du profil.');
    }
  };

  const handleMarkRead = async (id: number) => {
    await notificationApi.markRead(id);
    await loadAll();
  };

  const handleMarkAllRead = async () => {
    await notificationApi.markAllRead();
    await loadAll();
  };

  const statusBadge = (status: Reservation['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-emerald-100 text-emerald-800';
      case 'MODIFIED':
        return 'bg-amber-100 text-amber-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-700';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">
          Bonjour, {user.firstName} 👋
        </h1>
        <p className="text-slate-600 mt-1">
          Consultez votre historique de réservations, gérez votre profil et suivez vos notifications.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => switchTab('reservations')}
          className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold flex items-center gap-2 transition ${
            tab === 'reservations' ? 'bg-atlas-navy text-atlas-gold shadow' : 'bg-white text-slate-600 border border-atlas-border'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          Mes réservations ({reservations.length})
        </button>
        <button
          onClick={() => switchTab('notifications')}
          className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold flex items-center gap-2 transition ${
            tab === 'notifications' ? 'bg-atlas-gold text-atlas-navy shadow' : 'bg-white text-slate-600 border border-atlas-border'
          }`}
        >
          <Bell className="w-4 h-4" />
          Notifications ({notifications.filter((n) => !n.read).length})
        </button>
        <button
          onClick={() => switchTab('profile')}
          className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold flex items-center gap-2 transition ${
            tab === 'profile' ? 'bg-atlas-navy text-white shadow' : 'bg-white text-slate-600 border border-atlas-border'
          }`}
        >
          <UserCircle2 className="w-4 h-4" />
          Mon profil
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-10 text-center text-slate-500 border border-slate-100">
          Chargement...
        </div>
      ) : tab === 'reservations' ? (
        reservations.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
            Vous n'avez encore effectué aucune réservation.
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-lg font-bold text-slate-900">{r.hotelName}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusBadge(r.status)}`}>
                      {r.status}
                    </span>
                    {r.offerId && (
                      <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[11px] font-semibold">
                        Offre promo
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-1">
                    {r.hotelCity} · Du <span className="font-medium">{r.checkInDate}</span> au{' '}
                    <span className="font-medium">{r.checkOutDate}</span> · {r.guests} voyageur(s) · {r.rooms} ch.
                  </p>
                  {r.specialRequests && (
                    <p className="text-xs text-slate-500 mt-1 italic">Note : {r.specialRequests}</p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <p className="text-xl font-extrabold text-slate-900">
                    {Number(r.totalPrice).toLocaleString('fr-FR')} MAD
                  </p>
                  {r.status !== 'CANCELLED' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(r)}
                        className="px-3 py-1.5 rounded-lg border border-blue-200 text-blue-700 hover:bg-blue-50 text-xs font-medium flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Modifier
                      </button>
                      <button
                        onClick={() => handleCancelReservation(r.id)}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Annuler
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : tab === 'notifications' ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Centre de notifications (RabbitMQ)</h2>
            {notifications.some((n) => !n.read) && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
              >
                <CheckCheck className="w-4 h-4" /> Tout marquer comme lu
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              Aucune notification pour le moment.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`p-5 flex items-start justify-between gap-4 ${
                    n.read ? 'bg-white' : 'bg-orange-50/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {!n.read && <span className="w-2 h-2 rounded-full bg-orange-600" />}
                      <p className="font-semibold text-sm text-slate-900">{n.title}</p>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                        {n.type}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {new Date(n.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  {!n.read && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      className="text-xs text-blue-700 font-medium hover:underline shrink-0"
                    >
                      Lu
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm max-w-xl space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">Informations personnelles</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Prénom</label>
              <input
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Nom</label>
              <input
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1">Email</label>
            <input
              disabled
              value={user.email}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Téléphone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Ville</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          {profileMsg && (
            <p className="text-sm font-medium text-emerald-700">{profileMsg}</p>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-atlas-navy hover:bg-atlas-gold hover:text-atlas-navy text-white text-xs uppercase tracking-wider font-semibold flex items-center gap-2 transition"
          >
            <Save className="w-4 h-4" /> Enregistrer les modifications
          </button>
        </form>
      )}

      {/* Edit Reservation Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveReservation}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-slate-900">
              Modifier la réservation #{editing.id}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1">Arrivée</label>
                <input
                  type="date"
                  required
                  value={editCheckIn}
                  onChange={(e) => setEditCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 block mb-1">Départ</label>
                <input
                  type="date"
                  required
                  value={editCheckOut}
                  onChange={(e) => setEditCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Voyageurs</label>
              <input
                type="number"
                min={1}
                value={editGuests}
                onChange={(e) => setEditGuests(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Demandes spéciales</label>
              <textarea
                rows={2}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm"
              >
                Fermer
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
