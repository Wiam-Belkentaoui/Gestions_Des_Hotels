import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BedDouble,
  Calendar,
  CheckCircle2,
  ChevronRight,
  DoorOpen,
  MapPin,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { hotelApi, offerApi, reservationApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { AvailabilityResponse, Hotel, Offer } from '../types';

const GALLERY_FALLBACKS = [
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
];

function addDaysISO(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function getMonthDays(baseDate: Date) {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay(); // 0 = Sun
  const offset = (firstDay + 6) % 7; // Mon-based
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push(iso);
  }
  return cells;
}

export function HotelDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshUnreadCount } = useAuth();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [relatedHotels, setRelatedHotels] = useState<Hotel[]>([]);
  const [detailTab, setDetailTab] = useState<'overview' | 'amenities' | 'reviews' | 'location'>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [appliedOfferId, setAppliedOfferId] = useState<number | null>(null);
  const [selectedSuite, setSelectedSuite] = useState<'deluxe' | 'junior' | 'royal'>('deluxe');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || addDaysISO(3));
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || addDaysISO(6));
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');

  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    Promise.all([
      hotelApi.getById(Number(id)),
      offerApi.listActive({ hotelId: Number(id) }),
      hotelApi.search({ minRooms: 1 }),
    ])
      .then(([h, o, all]) => {
        setHotel(h);
        setOffers(o);
        setRelatedHotels(all.filter((x) => x.id !== h.id).slice(0, 3));
        const paramOffer = searchParams.get('offerId');
        if (paramOffer && o.some((x) => x.id === Number(paramOffer))) {
          setAppliedOfferId(Number(paramOffer));
        } else if (o.length > 0) {
          setAppliedOfferId(o[0].id);
        }
      })
      .catch(() => setError("Cet établissement est introuvable ou indisponible."))
      .finally(() => setLoading(false));
  }, [id]);

  const activeOffer = offers.find((o) => o.id === appliedOfferId) || null;
  const primaryOffer = offers[0] || null;

  const nights = useMemo(() => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.round((end.getTime() - start.getTime()) / 86400000);
    return diff > 0 ? diff : 0;
  }, [checkIn, checkOut]);

  const baseNightly = activeOffer
    ? Number(activeOffer.discountedPrice)
    : Number(hotel?.pricePerNight || 0);
  const totalPrice = baseNightly * nights * rooms;

  const todayDate = new Date();
  const monthLabel = todayDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const calendarCells = useMemo(() => getMonthDays(todayDate), []);

  const handleCalendarClick = (iso: string) => {
    setAvailability(null);
    if (!checkIn || (checkIn && checkOut && iso <= checkIn)) {
      setCheckIn(iso);
      const next = new Date(iso);
      next.setDate(next.getDate() + 2);
      setCheckOut(next.toISOString().split('T')[0]);
    } else if (iso > checkIn) {
      setCheckOut(iso);
    }
  };

  const handleCheckAvailability = async () => {
    if (!hotel) return;
    setBookingError('');
    setChecking(true);
    try {
      const res = await hotelApi.checkAvailability(hotel.id, checkIn, checkOut, rooms);
      setAvailability(res);
    } catch {
      setBookingError('Impossible de vérifier la disponibilité.');
    } finally {
      setChecking(false);
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotel) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    if (nights <= 0) {
      setBookingError("La date de départ doit être postérieure à la date d'arrivée.");
      return;
    }
    setBookingError('');
    setBookingMsg('');
    setSubmitting(true);
    try {
      await reservationApi.create({
        hotelId: hotel.id,
        offerId: activeOffer?.id ?? null,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guests,
        rooms,
        specialRequests: specialRequests.trim() || undefined,
      });
      await refreshUnreadCount();
      setBookingMsg('Réservation confirmée ! Retrouvez-la dans Mon Espace.');
      const updated = await hotelApi.getById(hotel.id);
      setHotel(updated);
    } catch (err: any) {
      setBookingError(err?.response?.data?.message || 'Erreur lors de la réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-atlas-muted">
        Chargement du sanctuaire...
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-red-700 font-medium mb-4">{error || 'Hôtel introuvable.'}</p>
        <Link to="/hotels" className="text-atlas-navy underline text-sm">
          ← Retour aux hôtels
        </Link>
      </div>
    );
  }

  const gallery = [
    hotel.imageUrl || GALLERY_FALLBACKS[0],
    GALLERY_FALLBACKS[1],
    GALLERY_FALLBACKS[2],
    GALLERY_FALLBACKS[3],
    GALLERY_FALLBACKS[4],
  ];

  const suites = [
    {
      key: 'deluxe' as const,
      name: 'Chambre Deluxe Courtyard',
      meta: '42 m² · Lit King · Vue Patio',
      price: Number(hotel.pricePerNight),
      image: GALLERY_FALLBACKS[1],
    },
    {
      key: 'junior' as const,
      name: 'Suite Junior Atlas',
      meta: '68 m² · Salon privé · Terrasse',
      price: Math.round(Number(hotel.pricePerNight) * 1.35),
      image: GALLERY_FALLBACKS[2],
    },
    {
      key: 'royal' as const,
      name: 'Pavillon Royal Signature',
      meta: '115 m² · Piscine privée · Majordome',
      price: Math.round(Number(hotel.pricePerNight) * 1.85),
      image: GALLERY_FALLBACKS[3],
    },
  ];

  return (
    <div className="min-h-screen bg-white text-black pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-atlas-muted mb-4">
          <Link to="/" className="hover:text-atlas-navy">
            Accueil
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/hotels" className="hover:text-atlas-navy">
            Nos Hôtels
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-atlas-navy font-medium">{hotel.city}</span>
        </nav>

        {/* Title Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-atlas-goldDark text-xs font-semibold mb-1.5">
              <span className="flex items-center gap-0.5">
                {Array.from({ length: hotel.stars }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-atlas-gold text-atlas-gold" />
                ))}
              </span>
              <span className="uppercase tracking-[0.2em]">{hotel.region}</span>
            </div>
            <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-atlas-navy">
              {hotel.name}
            </h1>
            <p className="text-sm text-atlas-muted flex items-center gap-1.5 mt-1.5">
              <MapPin className="w-4 h-4 text-atlas-goldDark" />
              {hotel.address}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-atlas-muted">Tarif de référence</p>
            <p className="text-2xl font-bold text-atlas-navy">
              {Number(hotel.pricePerNight).toLocaleString('fr-FR')}{' '}
              <span className="text-xs font-normal text-atlas-muted">MAD / nuit</span>
            </p>
          </div>
        </div>

        {/* 5-Photo Editorial Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-10 h-[320px] sm:h-[420px]">
          <div className="md:col-span-2 h-full rounded-xl overflow-hidden bg-slate-200">
            <img src={gallery[0]} alt={hotel.name} className="w-full h-full object-cover" />
          </div>
          <div className="hidden md:grid grid-rows-2 gap-3 h-full">
            <div className="rounded-xl overflow-hidden bg-slate-200">
              <img src={gallery[1]} alt="Suite" className="w-full h-full object-cover" />
            </div>
            <div className="rounded-xl overflow-hidden bg-slate-200">
              <img src={gallery[2]} alt="Intérieur" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="hidden md:grid grid-rows-2 gap-3 h-full">
            <div className="rounded-xl overflow-hidden bg-slate-200">
              <img src={gallery[3]} alt="Architecture" className="w-full h-full object-cover" />
            </div>
            <div className="rounded-xl overflow-hidden bg-slate-200">
              <img src={gallery[4]} alt="Piscine" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        {/* Split Details & Sticky Booking Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Section Tabs */}
            <div className="flex flex-wrap gap-6 border-b border-atlas-border text-sm">
              {[
                { key: 'overview' as const, label: 'Aperçu' },
                { key: 'amenities' as const, label: 'Équipements' },
                { key: 'reviews' as const, label: 'Avis Clients' },
                { key: 'location' as const, label: 'Localisation' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setDetailTab(t.key)}
                  className={`pb-3 font-medium transition border-b-2 -mb-px ${
                    detailTab === t.key
                      ? 'border-atlas-gold text-atlas-navy font-semibold'
                      : 'border-transparent text-atlas-muted hover:text-atlas-navy'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {detailTab === 'overview' && (
              <>
            {/* Overview */}
            <section>
              <h2 className="font-serif-display text-2xl font-semibold text-atlas-navy">
                L’architecture &amp; l’esprit du lieu
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">{hotel.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                <div className="bg-white rounded-xl border border-atlas-border p-4">
                  <p className="text-[10px] uppercase tracking-wider text-atlas-muted">Catégorie</p>
                  <p className="text-lg font-bold text-atlas-navy mt-0.5">{hotel.stars} étoiles</p>
                </div>
                <div className="bg-white rounded-xl border border-atlas-border p-4">
                  <p className="text-[10px] uppercase tracking-wider text-atlas-muted">Capacité</p>
                  <p className="text-lg font-bold text-atlas-navy mt-0.5">{hotel.totalRooms} ch.</p>
                </div>
                <div className="bg-white rounded-xl border border-atlas-border p-4">
                  <p className="text-[10px] uppercase tracking-wider text-atlas-muted">Disponibles</p>
                  <p className="text-lg font-bold text-emerald-700 mt-0.5">
                    {hotel.availableRooms} ch.
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-atlas-border p-4">
                  <p className="text-[10px] uppercase tracking-wider text-atlas-muted">Ville</p>
                  <p className="text-lg font-bold text-atlas-navy mt-0.5">{hotel.city}</p>
                </div>
              </div>
            </section>

            {/* Active Offer Banner */}
            {primaryOffer && (
              <section className="bg-atlas-navy text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-atlas-gold font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    Offre Saisonnière Active
                  </span>
                  <h3 className="font-serif-display text-xl font-semibold mt-1">
                    {primaryOffer.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    <span className="line-through mr-2">{primaryOffer.originalPrice} MAD</span>
                    <span className="text-atlas-gold font-bold text-sm">
                      {primaryOffer.discountedPrice} MAD / nuit
                    </span>{' '}
                    · Valable jusqu’au {primaryOffer.expirationDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setAppliedOfferId(appliedOfferId === primaryOffer.id ? null : primaryOffer.id)
                  }
                  className={`px-5 py-2.5 rounded-md text-xs font-bold uppercase tracking-wider transition shrink-0 ${
                    appliedOfferId === primaryOffer.id
                      ? 'bg-emerald-500 text-white'
                      : 'bg-atlas-gold hover:bg-atlas-goldDark text-atlas-navy'
                  }`}
                >
                  {appliedOfferId === primaryOffer.id ? 'Offre appliquée ✓' : 'Appliquer l’offre'}
                </button>
              </section>
            )}

            {/* Suites & Pavillons */}
            <section>
              <h2 className="font-serif-display text-2xl font-semibold text-atlas-navy mb-4">
                Suites &amp; Pavillons Disponibles
              </h2>
              <div className="space-y-4">
                {suites.map((suite) => (
                  <div
                    key={suite.key}
                    className={`bg-white rounded-xl border overflow-hidden flex flex-col sm:flex-row transition ${
                      selectedSuite === suite.key ? 'border-atlas-gold shadow-md' : 'border-atlas-border'
                    }`}
                  >
                    <img
                      src={suite.image}
                      alt={suite.name}
                      className="sm:w-48 h-40 sm:h-auto object-cover"
                    />
                    <div className="p-5 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-serif-display text-lg font-semibold text-atlas-navy">
                          {suite.name}
                        </h3>
                        <p className="text-xs text-atlas-muted mt-1 flex items-center gap-1.5">
                          <BedDouble className="w-3.5 h-3.5 text-atlas-goldDark" />
                          {suite.meta}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-bold text-atlas-navy">
                          {suite.price.toLocaleString('fr-FR')}{' '}
                          <span className="text-[11px] font-normal text-atlas-muted">MAD/nuit</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedSuite(suite.key)}
                          className={`mt-2 px-4 py-1.5 rounded text-[11px] font-semibold uppercase tracking-wider transition ${
                            selectedSuite === suite.key
                              ? 'bg-atlas-gold text-atlas-navy'
                              : 'bg-atlas-navy text-white hover:bg-atlas-navyLight'
                          }`}
                        >
                          {selectedSuite === suite.key ? 'Sélectionnée' : 'Choisir'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Amenities */}
            {hotel.amenities && (
              <section>
                <h2 className="font-serif-display text-2xl font-semibold text-atlas-navy mb-4">
                  Équipements &amp; Services du Sanctuaire
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {hotel.amenities.split(',').map((a) => (
                    <div
                      key={a}
                      className="bg-white border border-atlas-border rounded-lg px-4 py-3 text-sm text-atlas-ink flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-atlas-goldDark shrink-0" />
                      <span>{a.trim()}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Availability Calendar */}
            <section className="bg-white rounded-xl border border-atlas-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif-display text-2xl font-semibold text-atlas-navy">
                  Disponibilités — <span className="capitalize">{monthLabel}</span>
                </h2>
                <span className="text-xs text-atlas-muted">
                  Cliquez sur une date pour définir votre séjour
                </span>
              </div>
              <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold text-atlas-muted mb-2">
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {calendarCells.map((iso, idx) => {
                  if (!iso) return <div key={`empty-${idx}`} />;
                  const dayNum = Number(iso.split('-')[2]);
                  const isEdge = iso === checkIn || iso === checkOut;
                  const inRange = iso > checkIn && iso < checkOut;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => handleCalendarClick(iso)}
                      className={`h-10 rounded-lg text-xs font-medium transition ${
                        isEdge
                          ? 'bg-atlas-navy text-atlas-gold font-bold shadow'
                          : inRange
                          ? 'bg-atlas-gold/25 text-atlas-navy font-semibold'
                          : 'bg-atlas-ivory hover:bg-atlas-cream text-atlas-ink'
                      }`}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Reviews */}
            <section>
              <h2 className="font-serif-display text-2xl font-semibold text-atlas-navy mb-4">
                Avis de nos hôtes
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-atlas-border p-5">
                  <p className="text-sm italic text-slate-600">
                    « Un cadre somptueux, un accueil chaleureux et une propreté irréprochable. Nous
                    reviendrons sans hésiter. »
                  </p>
                  <p className="text-xs font-semibold text-atlas-navy mt-3">Mehdi E. · 5/5</p>
                </div>
                <div className="bg-white rounded-xl border border-atlas-border p-5">
                  <p className="text-sm italic text-slate-600">
                    « Réservation rapide et transparente, les chambres correspondent parfaitement aux
                    photos. Une perle au Maroc. »
                  </p>
                  <p className="text-xs font-semibold text-atlas-navy mt-3">Sofia R. · 5/5</p>
                </div>
              </div>
            </section>
              </>
            )}

            {detailTab === 'amenities' && (
              <section className="bg-white rounded-xl border border-atlas-border p-6">
                <h2 className="font-serif-display text-2xl font-semibold text-atlas-navy mb-4">
                  Équipements &amp; Services inclus
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(hotel.amenities || 'Wi-Fi Fibre, Piscine, Spa & Hammam, Restaurant gastronomique, Navette aéroport, Parking privé')
                    .split(',')
                    .map((item) => (
                      <div key={item} className="flex items-center gap-2.5 text-sm text-atlas-navy py-1.5">
                        <CheckCircle2 className="w-4 h-4 text-atlas-gold shrink-0" />
                        <span>{item.trim()}</span>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {detailTab === 'reviews' && (
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { name: 'Mehdi E.', score: '5/5', text: 'Un cadre somptueux, un accueil chaleureux et une propreté irréprochable.' },
                  { name: 'Sofia R.', score: '5/5', text: 'Réservation rapide et transparente, les suites sont magnifiques.' },
                  { name: 'Karima L.', score: '4.8/5', text: 'Le spa hammam et le petit-déjeuner marocain valent absolument le détour.' },
                  { name: 'Thomas M.', score: '4.9/5', text: 'Architecture remarquable et personnel très attentif à nos besoins.' },
                ].map((rev) => (
                  <div key={rev.name} className="bg-white rounded-xl border border-atlas-border p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm text-atlas-navy">{rev.name}</span>
                      <span className="text-xs font-bold text-atlas-goldDark">{rev.score}</span>
                    </div>
                    <p className="text-sm italic text-slate-600">« {rev.text} »</p>
                  </div>
                ))}
              </section>
            )}

            {detailTab === 'location' && (
              <section className="bg-white rounded-xl border border-atlas-border p-6">
                <h2 className="font-serif-display text-2xl font-semibold text-atlas-navy mb-2">
                  Localisation
                </h2>
                <p className="text-sm text-slate-600 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-atlas-goldDark" />
                  {hotel.address} — {hotel.city}, {hotel.region}, Maroc
                </p>
                <div className="mt-4 p-6 rounded-xl bg-atlas-navy text-white text-center">
                  <p className="font-serif-display text-lg text-atlas-gold">{hotel.city}</p>
                  <p className="text-xs text-slate-300 mt-1">
                    Région {hotel.region} · Service de transfert privé disponible sur demande
                  </p>
                </div>
              </section>
            )}
          </div>

          {/* Right: Sticky Booking Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <form
              onSubmit={handleConfirmBooking}
              className="bg-white rounded-2xl border border-atlas-border shadow-xl overflow-hidden"
            >
              <div className="bg-atlas-navy px-6 py-5 text-white">
                <p className="text-[10px] uppercase tracking-[0.25em] text-atlas-gold font-semibold">
                  Réservation Directe
                </p>
                <p className="text-2xl font-bold mt-1">
                  {baseNightly.toLocaleString('fr-FR')}{' '}
                  <span className="text-xs font-normal text-slate-300">MAD / nuit</span>
                </p>
                {activeOffer && (
                  <p className="text-[11px] text-atlas-gold mt-1">
                    Tarif promotionnel appliqué ({activeOffer.title})
                  </p>
                )}
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted flex items-center gap-1 mb-1">
                      <Calendar className="w-3 h-3" /> Arrivée
                    </label>
                    <input
                      type="date"
                      required
                      value={checkIn}
                      onChange={(e) => {
                        setCheckIn(e.target.value);
                        setAvailability(null);
                      }}
                      className="w-full rounded-lg border border-atlas-border px-2.5 py-2 text-xs bg-atlas-ivory/40"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted flex items-center gap-1 mb-1">
                      <Calendar className="w-3 h-3" /> Départ
                    </label>
                    <input
                      type="date"
                      required
                      value={checkOut}
                      onChange={(e) => {
                        setCheckOut(e.target.value);
                        setAvailability(null);
                      }}
                      className="w-full rounded-lg border border-atlas-border px-2.5 py-2 text-xs bg-atlas-ivory/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted flex items-center gap-1 mb-1">
                      <Users className="w-3 h-3" /> Voyageurs
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-lg border border-atlas-border px-3 py-2 text-sm bg-atlas-ivory/40"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted flex items-center gap-1 mb-1">
                      <DoorOpen className="w-3 h-3" /> Chambres
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, hotel.availableRooms)}
                      value={rooms}
                      onChange={(e) => {
                        setRooms(Number(e.target.value));
                        setAvailability(null);
                      }}
                      className="w-full rounded-lg border border-atlas-border px-3 py-2 text-sm bg-atlas-ivory/40"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted block mb-1">
                    Demandes particulières
                  </label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Arrivée tardive, transfert aéroport..."
                    className="w-full rounded-lg border border-atlas-border px-3 py-2 text-xs bg-atlas-ivory/40"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleCheckAvailability}
                    disabled={checking || nights <= 0}
                    className="px-3.5 py-2 rounded-lg border border-atlas-navy text-atlas-navy text-xs font-semibold hover:bg-atlas-cream disabled:opacity-50"
                  >
                    {checking ? 'Vérification...' : 'Vérifier dispo.'}
                  </button>
                  {availability && (
                    <span
                      className={`text-xs font-semibold flex items-center gap-1 ${
                        availability.available ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {availability.available ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {availability.availableRooms} dispo.
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5" />
                          Complet
                        </>
                      )}
                    </span>
                  )}
                </div>

                <div className="bg-atlas-ivory rounded-xl p-4 flex items-center justify-between border border-atlas-border">
                  <span className="text-xs text-atlas-muted">
                    {nights} nuit(s) × {rooms} ch.
                  </span>
                  <span className="text-xl font-extrabold text-atlas-navy">
                    {totalPrice.toLocaleString('fr-FR')} MAD
                  </span>
                </div>

                {bookingError && (
                  <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                    {bookingError}
                  </p>
                )}
                {bookingMsg && (
                  <p className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                    {bookingMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || (availability !== null && !availability.available)}
                  className="w-full py-3 rounded-lg bg-atlas-navy hover:bg-atlas-gold hover:text-atlas-navy text-white text-xs font-bold uppercase tracking-[0.16em] transition shadow disabled:opacity-50"
                >
                  {user
                    ? submitting
                      ? 'Confirmation...'
                      : 'Confirmer la réservation'
                    : 'Se connecter pour réserver'}
                </button>
              </div>
            </form>
          </aside>
        </div>

        {/* Related Hotels */}
        {relatedHotels.length > 0 && (
          <section className="mt-16 pt-10 border-t border-atlas-border">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif-display text-2xl font-semibold text-atlas-navy">
                Hôtels Similaires
              </h2>
              <Link
                to="/hotels"
                className="text-xs font-semibold text-atlas-navy hover:text-atlas-goldDark flex items-center gap-1"
              >
                Voir tout <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedHotels.map((rh) => (
                <Link
                  key={rh.id}
                  to={`/hotels/${rh.id}`}
                  className="bg-white rounded-xl overflow-hidden border border-atlas-border shadow-sm hover:shadow-lg transition group flex flex-col"
                >
                  <div className="h-40 overflow-hidden bg-slate-200">
                    <img
                      src={rh.imageUrl || GALLERY_FALLBACKS[0]}
                      alt={rh.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-serif-display text-sm font-semibold text-atlas-navy truncate">
                        {rh.name}
                      </h3>
                      <p className="text-[11px] text-atlas-muted">{rh.city} · {rh.stars}★</p>
                    </div>
                    <span className="w-7 h-7 rounded-full border border-atlas-border bg-atlas-ivory group-hover:bg-atlas-gold flex items-center justify-center shrink-0 transition">
                      <ArrowRight className="w-3.5 h-3.5 text-atlas-navy" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
