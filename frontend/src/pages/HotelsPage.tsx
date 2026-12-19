import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BedDouble,
  Headphones,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Tag,
} from 'lucide-react';
import { hotelApi, offerApi } from '../api/client';
import { BookingModal } from '../components/BookingModal';
import type { Hotel, Offer } from '../types';

const MOROCCAN_REGIONS = [
  'Marrakech-Safi',
  'Souss-Massa',
  'Fès-Meknès',
  'Casablanca-Settat',
  'Tanger-Tétouan-Al Hoceïma',
  'Rabat-Salé-Kénitra',
  'Drâa-Tafilalet',
  'Oriental',
];

// Approximate SVG positions (viewBox 0 0 360 400) for Moroccan cities
const CITY_COORDS: Record<string, { x: number; y: number }> = {
  tanger: { x: 185, y: 42 },
  chefchaouen: { x: 205, y: 72 },
  rabat: { x: 152, y: 120 },
  casablanca: { x: 132, y: 148 },
  fès: { x: 218, y: 128 },
  fes: { x: 218, y: 128 },
  marrakech: { x: 148, y: 222 },
  agadir: { x: 102, y: 286 },
  ouarzazate: { x: 192, y: 266 },
};

function getPinCoords(city: string, index: number) {
  const key = city.trim().toLowerCase();
  return CITY_COORDS[key] || { x: 140 + (index % 3) * 35, y: 150 + (index % 4) * 35 };
}

export function HotelsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [city, setCity] = useState(searchParams.get('city') || '');
  const [region, setRegion] = useState(searchParams.get('region') || '');
  const [minStars, setMinStars] = useState(searchParams.get('minStars') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const checkIn = searchParams.get('checkIn') || undefined;
  const checkOut = searchParams.get('checkOut') || undefined;

  const [activeHotelId, setActiveHotelId] = useState<number | null>(null);
  const [bookingHotel, setBookingHotel] = useState<Hotel | null>(null);

  const loadHotels = async (filters?: {
    city?: string;
    region?: string;
    minStars?: string;
    maxPrice?: string;
  }) => {
    const c = filters ? filters.city : city;
    const r = filters ? filters.region : region;
    const s = filters ? filters.minStars : minStars;
    const p = filters ? filters.maxPrice : maxPrice;

    setLoading(true);
    setError('');
    try {
      const [h, o] = await Promise.all([
        hotelApi.search({
          city: c || undefined,
          region: r || undefined,
          minStars: s ? Number(s) : undefined,
          maxPrice: p ? Number(p) : undefined,
          minRooms: 1,
        }),
        offerApi.listActive(),
      ]);
      setHotels(h);
      setOffers(o);
      if (h.length > 0) setActiveHotelId(h[0].id);
      else setActiveHotelId(null);
    } catch {
      setError("Impossible de charger les sanctuaires. Vérifiez que l'API Gateway est démarrée.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHotels({
      city: searchParams.get('city') || '',
      region: searchParams.get('region') || '',
      minStars: searchParams.get('minStars') || '',
      maxPrice: searchParams.get('maxPrice') || '',
    });
  }, []);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (city.trim()) next.set('city', city.trim());
    if (region) next.set('region', region);
    if (minStars) next.set('minStars', minStars);
    if (maxPrice) next.set('maxPrice', maxPrice);
    setSearchParams(next);
    loadHotels({ city, region, minStars, maxPrice });
  };

  const handleReset = () => {
    setCity('');
    setRegion('');
    setMinStars('');
    setMaxPrice('');
    setSearchParams({});
    loadHotels({ city: '', region: '', minStars: '', maxPrice: '' });
  };

  const activeHotel = hotels.find((h) => h.id === activeHotelId) || hotels[0] || null;
  const offerByHotel = new Map<number, Offer>();
  offers.forEach((o) => {
    if (!offerByHotel.has(o.hotelId)) offerByHotel.set(o.hotelId, o);
  });

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Header & Filter Bar */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-[10px] uppercase tracking-[0.28em] text-atlas-goldDark font-semibold">
            Collection Maison Atlas
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-atlas-navy mt-1">
            Découvrez Nos Sanctuaires Marocains
          </h1>

          <form
            onSubmit={handleApplyFilters}
            className="mt-6 bg-white rounded-xl border border-atlas-border shadow-sm p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
          >
            <div className="lg:col-span-3">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted block mb-1">
                Ville / Destination
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Marrakech, Fès, Tanger..."
                className="w-full px-3 py-2 rounded-lg border border-atlas-border text-sm bg-atlas-ivory/40 focus:ring-2 focus:ring-atlas-gold outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted block mb-1">
                Région
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-atlas-border text-sm bg-atlas-ivory/40 focus:ring-2 focus:ring-atlas-gold outline-none"
              >
                <option value="">Toutes les régions</option>
                {MOROCCAN_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted block mb-1">
                Catégorie
              </label>
              <select
                value={minStars}
                onChange={(e) => setMinStars(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-atlas-border text-sm bg-atlas-ivory/40 focus:ring-2 focus:ring-atlas-gold outline-none"
              >
                <option value="">Toutes</option>
                <option value="3">3★ et plus</option>
                <option value="4">4★ et plus</option>
                <option value="5">5★ uniquement</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-atlas-muted block mb-1">
                Budget max (MAD)
              </label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="ex: 1600"
                className="w-full px-3 py-2 rounded-lg border border-atlas-border text-sm bg-atlas-ivory/40 focus:ring-2 focus:ring-atlas-gold outline-none"
              />
            </div>

            <div className="lg:col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 h-[38px] rounded-lg bg-atlas-navy hover:bg-atlas-gold hover:text-atlas-navy text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
              >
                <Search className="w-3.5 h-3.5" />
                Filtrer
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="h-[38px] px-2.5 rounded-lg border border-atlas-border text-atlas-muted hover:text-atlas-navy hover:bg-atlas-cream transition"
                title="Réinitialiser"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Split Content: Grid + Interactive Map */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 2-Column Hotel Grid */}
          <div className="lg:col-span-7">
            <p className="text-xs uppercase tracking-[0.18em] text-atlas-muted font-semibold mb-4">
              {hotels.length} établissement{hotels.length > 1 ? 's' : ''} disponible{hotels.length > 1 ? 's' : ''}
            </p>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white rounded-xl h-80 animate-pulse border border-atlas-border" />
                ))}
              </div>
            ) : hotels.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center border border-atlas-border text-atlas-muted">
                Aucun sanctuaire ne correspond à vos critères.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {hotels.map((hotel) => {
                  const promo = offerByHotel.get(hotel.id);
                  const isHighlighted = activeHotel?.id === hotel.id;
                  return (
                    <article
                      key={hotel.id}
                      onMouseEnter={() => setActiveHotelId(hotel.id)}
                      className={`bg-white rounded-xl overflow-hidden border transition flex flex-col ${
                        isHighlighted
                          ? 'border-atlas-gold shadow-xl'
                          : 'border-atlas-border shadow-sm hover:shadow-lg'
                      }`}
                    >
                      <Link to={`/hotels/${hotel.id}`} className="relative h-48 bg-slate-200 block overflow-hidden">
                        <img
                          src={
                            hotel.imageUrl ||
                            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80'
                          }
                          alt={hotel.name}
                          className="w-full h-full object-cover hover:scale-105 transition duration-500"
                        />
                        {promo && (
                          <div className="absolute top-3 left-3 bg-atlas-gold text-atlas-navy px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow">
                            <Tag className="w-3 h-3" />
                            Offre active
                          </div>
                        )}
                        <div className="absolute top-3 right-3 bg-atlas-navy/90 text-atlas-gold px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1">
                          <Star className="w-3 h-3 fill-atlas-gold" />
                          {hotel.stars}
                        </div>
                      </Link>

                      <div className="p-5 flex-1 flex flex-col">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-atlas-muted flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-atlas-goldDark" />
                          {hotel.city}
                        </p>
                        <h3 className="font-serif-display text-lg font-semibold text-atlas-navy mt-1">
                          {hotel.name}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 flex-1">
                          {hotel.description}
                        </p>

                        <div className="mt-3 text-[11px] text-atlas-muted flex items-center gap-1.5">
                          <BedDouble className="w-3.5 h-3.5 text-atlas-goldDark" />
                          {hotel.availableRooms} chambres disponibles
                        </div>

                        <div className="mt-4 pt-3 border-t border-atlas-border flex items-end justify-between gap-2">
                          <div>
                            {promo ? (
                              <>
                                <p className="text-[11px] line-through text-slate-400">
                                  {Number(hotel.pricePerNight).toLocaleString('fr-FR')} MAD
                                </p>
                                <p className="text-lg font-bold text-atlas-navy">
                                  {Number(promo.discountedPrice).toLocaleString('fr-FR')}{' '}
                                  <span className="text-[10px] font-normal text-atlas-muted">MAD</span>
                                </p>
                              </>
                            ) : (
                              <p className="text-lg font-bold text-atlas-navy">
                                {Number(hotel.pricePerNight).toLocaleString('fr-FR')}{' '}
                                <span className="text-[10px] font-normal text-atlas-muted">MAD/nuit</span>
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setBookingHotel(hotel)}
                              className="px-3 py-1.5 rounded-full border border-atlas-navy text-atlas-navy hover:bg-atlas-cream text-[10px] font-semibold uppercase tracking-wider transition"
                            >
                              Réserver
                            </button>
                            <Link
                              to={`/hotels/${hotel.id}`}
                              className="w-8 h-8 rounded-full border border-atlas-border bg-atlas-ivory hover:bg-atlas-gold hover:border-atlas-gold text-atlas-navy flex items-center justify-center transition"
                              title="Voir le sanctuaire"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Sticky Interactive Morocco Map Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-atlas-navy rounded-2xl border border-white/10 shadow-2xl overflow-hidden text-white">
              <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-white/10">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.26em] text-atlas-gold font-semibold">
                    Carte Interactive
                  </p>
                  <h2 className="font-serif-display text-xl font-semibold text-white">
                    Royaume du Maroc
                  </h2>
                </div>
                <span className="text-[11px] text-slate-300">{hotels.length} sanctuaires</span>
              </div>

              <div className="relative p-4">
                <svg viewBox="0 0 360 360" className="w-full h-80 select-none">
                  {/* Stylized Morocco silhouette */}
                  <path
                    d="M170,22 L222,28 L254,48 L280,76 L296,120 L282,165 L270,210 L238,242 L205,270 L165,305 L125,332 L85,338 L72,306 L88,266 L104,225 L112,182 L124,142 L144,104 L158,64 Z"
                    fill="#131E38"
                    stroke="#C8A25A"
                    strokeWidth="1.2"
                    strokeOpacity="0.45"
                  />
                  {/* Subtle decorative latitude lines */}
                  <line x1="60" y1="110" x2="310" y2="110" stroke="#ffffff" strokeOpacity="0.06" strokeDasharray="3 4" />
                  <line x1="60" y1="190" x2="310" y2="190" stroke="#ffffff" strokeOpacity="0.06" strokeDasharray="3 4" />
                  <line x1="60" y1="270" x2="310" y2="270" stroke="#ffffff" strokeOpacity="0.06" strokeDasharray="3 4" />

                  {/* Price Pins */}
                  {hotels.map((h, i) => {
                    const { x, y } = getPinCoords(h.city, i);
                    const selected = activeHotel?.id === h.id;
                    const price = offerByHotel.get(h.id)?.discountedPrice ?? h.pricePerNight;
                    return (
                      <g
                        key={h.id}
                        transform={`translate(${x}, ${y})`}
                        onClick={() => setActiveHotelId(h.id)}
                        className="cursor-pointer"
                      >
                        <circle
                          r={selected ? 18 : 12}
                          fill="#C8A25A"
                          fillOpacity={selected ? 0.25 : 0.12}
                        />
                        <rect
                          x={-28}
                          y={-12}
                          width={56}
                          height={22}
                          rx={6}
                          fill={selected ? '#C8A25A' : '#0B1324'}
                          stroke="#C8A25A"
                          strokeWidth={selected ? 1.5 : 1}
                        />
                        <text
                          textAnchor="middle"
                          y={3}
                          fontSize="9"
                          fontWeight="700"
                          fill={selected ? '#0B1324' : '#F8F5EE'}
                        >
                          {Math.round(price)} MAD
                        </text>
                        <text
                          textAnchor="middle"
                          y={21}
                          fontSize="8"
                          fill={selected ? '#C8A25A' : '#94A3B8'}
                          fontWeight={selected ? '700' : '500'}
                        >
                          {h.city}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Selected Hotel Preview Card */}
              {activeHotel && (
                <div className="p-4 bg-white/5 border-t border-white/10 flex items-center gap-4">
                  <img
                    src={
                      activeHotel.imageUrl ||
                      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80'
                    }
                    alt={activeHotel.name}
                    className="w-20 h-20 rounded-lg object-cover shrink-0 border border-white/10"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-widest text-atlas-gold font-semibold">
                      {activeHotel.city} · {activeHotel.stars}★
                    </p>
                    <h4 className="font-serif-display text-base font-semibold text-white truncate">
                      {activeHotel.name}
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {Number(activeHotel.pricePerNight).toLocaleString('fr-FR')} MAD / nuit
                    </p>
                    <Link
                      to={`/hotels/${activeHotel.id}`}
                      className="inline-block mt-2 text-[11px] font-semibold text-atlas-gold hover:underline uppercase tracking-wider"
                    >
                      Voir le sanctuaire →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Bottom Trust Strip */}
      <section className="bg-[#0B1F44] text-white border-t border-white/10 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { icon: BedDouble, label: 'Séjours Premium au Maroc' },
            { icon: ShieldCheck, label: 'Réservation Sécurisée' },
            { icon: Headphones, label: 'Support Client 24/7' },
            { icon: Award, label: 'Approuvé par des Milliers' },
          ].map((b) => (
            <div key={b.label} className="flex flex-col items-center gap-2">
              <b.icon className="w-7 h-7 text-atlas-gold" />
              <p className="text-xs font-medium text-slate-200">{b.label}</p>
            </div>
          ))}
        </div>
      </section>

      {bookingHotel && (
        <BookingModal
          hotel={bookingHotel}
          offer={offerByHotel.get(bookingHotel.id) || null}
          defaultCheckIn={checkIn}
          defaultCheckOut={checkOut}
          onClose={() => setBookingHotel(null)}
          onBooked={() => loadHotels()}
        />
      )}
    </div>
  );
}
