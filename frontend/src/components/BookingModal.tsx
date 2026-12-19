import { useState, useMemo } from 'react';
import { X, CheckCircle2, AlertCircle, Calendar, Users, DoorOpen, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { hotelApi, reservationApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { AvailabilityResponse, Hotel, Offer } from '../types';

interface BookingModalProps {
  hotel: Hotel;
  offer?: Offer | null;
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  onClose: () => void;
  onBooked: () => void;
}

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function BookingModal({
  hotel,
  offer,
  defaultCheckIn,
  defaultCheckOut,
  onClose,
  onBooked,
}: BookingModalProps) {
  const { user, refreshUnreadCount } = useAuth();
  const navigate = useNavigate();

  const [checkIn, setCheckIn] = useState(defaultCheckIn || addDays(3));
  const [checkOut, setCheckOut] = useState(defaultCheckOut || addDays(6));
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');

  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const nights = useMemo(() => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [checkIn, checkOut]);

  const nightlyPrice = offer ? offer.discountedPrice : hotel.pricePerNight;
  const totalPrice = nights * rooms * nightlyPrice;

  const handleCheckAvailability = async () => {
    setError('');
    setChecking(true);
    try {
      const res = await hotelApi.checkAvailability(hotel.id, checkIn, checkOut, rooms);
      setAvailability(res);
    } catch {
      setError('Impossible de vérifier la disponibilité pour le moment.');
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    if (nights <= 0) {
      setError("La date de départ doit être postérieure à la date d'arrivée.");
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await reservationApi.create({
        hotelId: hotel.id,
        offerId: offer?.id ?? null,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guests,
        rooms,
        specialRequests: specialRequests.trim() || undefined,
      });
      setSuccess('Réservation confirmée ! Une notification vous a été envoyée.');
      await refreshUnreadCount();
      setTimeout(() => {
        onBooked();
        onClose();
      }, 1200);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erreur lors de la création de la réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-atlas-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-atlas-border">
        <div className="bg-atlas-navy px-6 py-4 text-white flex items-center justify-between">
          <div>
            <h3 className="font-serif-display text-lg font-semibold">{hotel.name}</h3>
            <p className="text-xs text-atlas-gold">{hotel.city} · {hotel.region}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/15">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {offer && (
            <div className="flex items-start gap-2.5 bg-orange-50 border border-orange-200 rounded-xl p-3 text-sm text-orange-900">
              <Sparkles className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Offre appliquée : {offer.title}</p>
                <p className="text-xs text-orange-700">
                  <span className="line-through mr-2">{offer.originalPrice} MAD</span>
                  <span className="font-bold">{offer.discountedPrice} MAD / nuit</span>
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5" /> Arrivée
              </label>
              <input
                type="date"
                required
                value={checkIn}
                onChange={(e) => {
                  setCheckIn(e.target.value);
                  setAvailability(null);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5" /> Départ
              </label>
              <input
                type="date"
                required
                value={checkOut}
                onChange={(e) => {
                  setCheckOut(e.target.value);
                  setAvailability(null);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1 mb-1">
                <Users className="w-3.5 h-3.5" /> Voyageurs
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1 mb-1">
                <DoorOpen className="w-3.5 h-3.5" /> Chambres
              </label>
              <input
                type="number"
                min={1}
                max={hotel.availableRooms || 10}
                value={rooms}
                onChange={(e) => {
                  setRooms(Number(e.target.value));
                  setAvailability(null);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">
              Demandes spéciales (optionnel)
            </label>
            <textarea
              rows={2}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Vue mer, arrivée tardive, lit bébé..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleCheckAvailability}
              disabled={checking || nights <= 0}
              className="px-4 py-2 rounded-xl border border-blue-700 text-blue-700 text-sm font-medium hover:bg-blue-50 disabled:opacity-50"
            >
              {checking ? 'Vérification...' : 'Vérifier disponibilité'}
            </button>

            {availability && (
              <span
                className={`text-xs font-semibold flex items-center gap-1 ${
                  availability.available ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {availability.available ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Disponible ({availability.availableRooms} ch.)
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4" />
                    Complet
                  </>
                )}
              </span>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-4 flex items-center justify-between">
            <div className="text-xs text-slate-600">
              {nights} nuit(s) × {rooms} chambre(s) × {nightlyPrice} MAD
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalPrice.toLocaleString('fr-FR')} MAD
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
              {success}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting || (availability !== null && !availability.available)}
              className="flex-1 py-2.5 rounded-xl bg-atlas-navy text-white text-xs uppercase tracking-wider font-semibold hover:bg-atlas-gold hover:text-atlas-navy disabled:opacity-50 shadow transition"
            >
              {user
                ? submitting
                  ? 'Confirmation...'
                  : 'Confirmer la réservation'
                : 'Se connecter pour réserver'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
