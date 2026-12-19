import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  Compass,
  Eye,
  Gem,
  Headphones,
  MapPin,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { hotelApi, offerApi } from '../api/client';
import type { Hotel, Offer } from '../types';

const DESTINATIONS = [
  {
    name: 'Marrakech',
    subtitle: 'Palais & Jardins de la Palme',
    count: 'Médina & Hivernage',
    image:
      'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Agadir',
    subtitle: 'Côte Atlantique & Lagons',
    count: 'Front de Mer & Spa',
    image:
      'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Fès',
    subtitle: 'Patrimoine & Zelliges Royaux',
    count: 'Médina Impériale',
    image:
      'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Tanger',
    subtitle: 'Détroit & Villas Andalous',
    count: 'Cap Spartel',
    image:
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
  },
];

const EXPERIENCES = [
  {
    title: "Dîner Privé dans le Désert d'Agafay",
    description:
      'Soirée aux lanternes sous la voûte étoilée, cuisine marocaine raffinée et musiciens gnaoua à 40 minutes de Marrakech.',
    tag: 'Signature',
    image:
      'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1000&q=80',
  },
  {
    title: 'Hammam & Spa Royal Marocain',
    description:
      'Rituel ancestral au savon noir beldi, ghassoul de l’Atlas et huile d’argan bio dans nos sanctuaires de bien-être.',
    tag: 'Bien-être',
    image:
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1000&q=80',
  },
];

const TESTIMONIALS = [
  {
    quote:
      "« Se réveiller face aux montagnes de l’Atlas, dans un calme absolu et entouré de zelliges façonnés à la main, fut l’expérience la plus mémorable de notre voyage au Maroc. »",
    author: 'Youssef & Salma B.',
    stay: 'Atlas Royal Marrakech',
  },
  {
    quote:
      "« Un service d’une attention rare. La réservation en ligne, la confirmation instantanée et les offres exclusives rendent chaque séjour avec Maison Atlas tout simplement fluide. »",
    author: 'Claire D.',
    stay: 'Riad Atlas Fès Médina',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [city, setCity] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [minStars, setMinStars] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  useEffect(() => {
    Promise.all([hotelApi.search({ minRooms: 1 }), offerApi.listActive()])
      .then(([h, o]) => {
        setHotels(h);
        setOffers(o);
      })
      .catch(() => {
        // leave empty if backend is down
      });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city.trim()) params.set('city', city.trim());
    if (minStars) params.set('minStars', minStars);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    navigate(`/hotels?${params.toString()}`);
  };

  const handleOfferClick = async (offer: Offer) => {
    try {
      await offerApi.recordView(offer.id);
    } catch {
      // ignore
    }
    navigate(`/hotels/${offer.hotelId}?offerId=${offer.id}`);
  };

  const featuredHotels = hotels.slice(0, 3);
  const featuredOffers = offers.slice(0, 2);

  return (
    <div className="bg-white text-black">
      {/* Hero Section */}
      <section className="relative bg-[#0B1F44] text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1800&q=85')",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, rgba(11,31,68,0.88), rgba(11,31,68,0.68), rgba(11,31,68,0.28))',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-36 lg:pt-28 lg:pb-44">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#D4AF37] font-semibold flex items-center gap-2 mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Hôtellerie Marocaine d’Exception
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-white">
              Découvrez le Maroc,
              <br />
              Séjournez d’Exception.
            </h1>
            <p className="mt-6 text-slate-100 text-base sm:text-lg leading-relaxed max-w-xl">
              Riads ancestraux, palaces de l’Atlas et retraites côtières sur tout le territoire
              marocain. Vérifiez la disponibilité en temps réel et profitez d’offres exclusives.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/hotels"
                className="px-6 py-3 rounded-md bg-[#D4AF37] hover:bg-[#B89425] text-black text-xs font-bold uppercase tracking-[0.16em] transition shadow-lg"
              >
                Explorer nos sanctuaires
              </Link>
              <a
                href="#offres"
                className="px-6 py-3 rounded-md border border-white/70 hover:border-[#D4AF37] hover:text-[#D4AF37] text-white text-xs font-semibold uppercase tracking-[0.16em] transition bg-black/20"
              >
                Voir les offres
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Search Bar */}
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 -mt-14 z-20">
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-xl shadow-2xl border border-atlas-border p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end"
        >
          <div className="md:col-span-3">
            <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-atlas-muted block mb-1.5">
              Destination
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-atlas-gold absolute left-3 top-2.5" />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Marrakech, Fès, Agadir..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-atlas-border text-sm bg-atlas-ivory/50 focus:ring-2 focus:ring-atlas-gold outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-atlas-muted block mb-1.5">
              Arrivée
            </label>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-atlas-border text-sm bg-atlas-ivory/50 focus:ring-2 focus:ring-atlas-gold outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-atlas-muted block mb-1.5">
              Départ
            </label>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-atlas-border text-sm bg-atlas-ivory/50 focus:ring-2 focus:ring-atlas-gold outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-atlas-muted block mb-1.5">
              Catégorie
            </label>
            <select
              value={minStars}
              onChange={(e) => setMinStars(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-atlas-border text-sm bg-atlas-ivory/50 focus:ring-2 focus:ring-atlas-gold outline-none"
            >
              <option value="">Toutes étoiles</option>
              <option value="3">3 étoiles +</option>
              <option value="4">4 étoiles +</option>
              <option value="5">5 étoiles</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              className="w-full h-[38px] rounded-lg bg-[#0B1F44] hover:bg-[#D4AF37] text-white hover:text-black text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition shadow"
            >
              <Search className="w-3.5 h-3.5 text-[#D4AF37]" />
              Vérifier disponibilité
            </button>
          </div>
        </form>
      </div>

      {/* Featured Moroccan Sanctuaries */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-atlas-goldDark font-semibold">
              Collection Signature
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-atlas-navy mt-1">
              Nos Sanctuaires Marocains
            </h2>
          </div>
          <Link
            to="/hotels"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-atlas-navy hover:text-atlas-goldDark flex items-center gap-1.5 transition"
          >
            Voir toute la collection ({hotels.length})
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {featuredHotels.map((hotel) => (
            <article
              key={hotel.id}
              className="bg-white rounded-xl overflow-hidden border border-atlas-border shadow-sm hover:shadow-xl transition group flex flex-col"
            >
              <Link to={`/hotels/${hotel.id}`} className="relative h-60 overflow-hidden bg-slate-200 block">
                <img
                  src={
                    hotel.imageUrl ||
                    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80'
                  }
                  alt={hotel.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute top-3 left-3 bg-atlas-navy/90 text-atlas-gold px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1">
                  <Star className="w-3 h-3 fill-atlas-gold" />
                  {hotel.stars} étoiles
                </div>
              </Link>
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-[11px] uppercase tracking-[0.2em] text-atlas-muted flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-atlas-goldDark" />
                  {hotel.city} · {hotel.region}
                </p>
                <h3 className="font-serif-display text-xl font-semibold text-atlas-navy mt-1.5">
                  {hotel.name}
                </h3>
                <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">
                  {hotel.description}
                </p>
                <div className="mt-5 pt-4 border-t border-atlas-border flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-atlas-muted">À partir de</p>
                    <p className="text-lg font-bold text-atlas-navy">
                      {Number(hotel.pricePerNight).toLocaleString('fr-FR')}{' '}
                      <span className="text-xs font-normal text-atlas-muted">MAD / nuit</span>
                    </p>
                  </div>
                  <Link
                    to={`/hotels/${hotel.id}`}
                    className="w-10 h-10 rounded-full border border-atlas-border hover:border-atlas-gold hover:bg-atlas-gold hover:text-atlas-navy text-atlas-navy flex items-center justify-center transition shrink-0"
                    title="Découvrir"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Plan Your Stay Banner */}
        <div className="mt-14 bg-[#0B1F44] rounded-2xl px-6 sm:px-10 py-7 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl border border-slate-200">
          <div className="flex items-center gap-4 text-white">
            <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif-display text-2xl font-semibold">
                Planifiez Votre Séjour
              </h3>
              <p className="text-sm text-slate-200 mt-0.5">
                Réservez dès maintenant et vivez une expérience marocaine inoubliable.
              </p>
            </div>
          </div>
          <Link
            to="/hotels"
            className="px-6 py-3 rounded-full bg-[#D4AF37] hover:bg-[#B89425] text-black text-xs font-bold uppercase tracking-[0.14em] flex items-center gap-2 transition shrink-0 shadow"
          >
            Réserver <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Why Choose Maison Atlas? */}
        <div className="mt-14">
          <div className="flex items-center gap-4 mb-8">
            <span className="h-px bg-atlas-border flex-1" />
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-atlas-navy text-center">
              Pourquoi Choisir Maison Atlas ?
            </h2>
            <span className="h-px bg-atlas-border flex-1" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Gem, title: 'Confort de Luxe', desc: 'Suites raffinées et services 5 étoiles.' },
              { icon: Headphones, title: 'Support 24/7', desc: 'Conciergerie dédiée à chaque étape.' },
              { icon: MapPin, title: "Emplacements d'Exception", desc: 'Adresses iconiques partout au Maroc.' },
              { icon: Compass, title: 'Expérience Authentique', desc: 'Art de vivre, zellige et hospitalité.' },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-xl border border-atlas-border p-6 text-center shadow-sm hover:border-atlas-gold transition"
              >
                <div className="w-11 h-11 rounded-full bg-atlas-ivory border border-atlas-gold/40 mx-auto flex items-center justify-center text-atlas-goldDark mb-3">
                  <item.icon className="w-5 h-5" />
                </div>
                <p className="font-serif-display font-semibold text-atlas-navy text-base">
                  {item.title}
                </p>
                <p className="text-xs text-atlas-muted mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Moroccan Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-10">
          <p className="text-[10px] uppercase tracking-[0.28em] text-atlas-goldDark font-semibold">
            Du Nord au Sud
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-atlas-navy mt-1">
            Destinations Emblématiques
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DESTINATIONS.map((dest) => (
            <Link
              key={dest.name}
              to={`/hotels?city=${encodeURIComponent(dest.name)}`}
              className="relative h-80 rounded-xl overflow-hidden group shadow-md"
            >
              <img
                src={dest.image}
                alt={dest.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-atlas-navy via-atlas-navy/35 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-[10px] uppercase tracking-[0.2em] text-atlas-gold font-semibold">
                  {dest.count}
                </p>
                <h3 className="font-serif-display text-2xl font-semibold mt-0.5">{dest.name}</h3>
                <p className="text-xs text-slate-300 mt-1">{dest.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Exclusive Seasonal Offers */}
      <section id="offres" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-atlas-goldDark font-semibold">
              Privilèges Limitée
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-atlas-navy mt-1">
              Offres Saisonnières Exclusives
            </h2>
          </div>
          <Link
            to="/hotels"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-atlas-navy hover:text-atlas-goldDark flex items-center gap-1.5"
          >
            Toutes les offres ({offers.length})
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {featuredOffers.map((offer, idx) => {
            const isDark = idx === 0;
            const discountPct = Math.round(
              ((offer.originalPrice - offer.discountedPrice) / offer.originalPrice) * 100
            );
            return (
              <div
                key={offer.id}
                className={`rounded-xl p-8 flex flex-col justify-between border shadow-md ${
                  isDark
                    ? 'bg-[#0B1F44] text-white border-[#0B1F44]'
                    : 'bg-white text-black border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`text-[10px] uppercase tracking-[0.22em] font-bold px-2.5 py-1 rounded ${
                        isDark ? 'bg-atlas-gold/20 text-atlas-gold' : 'bg-atlas-cream text-atlas-goldDark'
                      }`}
                    >
                      -{discountPct}% · {offer.hotelCity}
                    </span>
                    <span
                      className={`text-xs flex items-center gap-1 ${
                        isDark ? 'text-slate-300' : 'text-atlas-muted'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {offer.viewsCount} vues
                    </span>
                  </div>

                  <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold">
                    {offer.title}
                  </h3>
                  <p
                    className={`text-sm mt-2 leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {offer.description}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-current/15 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p
                      className={`text-xs line-through ${
                        isDark ? 'text-slate-400' : 'text-slate-400'
                      }`}
                    >
                      {Number(offer.originalPrice).toLocaleString('fr-FR')} MAD
                    </p>
                    <p className={`text-2xl font-bold ${isDark ? 'text-atlas-gold' : 'text-atlas-navy'}`}>
                      {Number(offer.discountedPrice).toLocaleString('fr-FR')}{' '}
                      <span className="text-xs font-normal opacity-80">MAD / nuit</span>
                    </p>
                    <p
                      className={`text-[11px] flex items-center gap-1 mt-1 ${
                        isDark ? 'text-slate-300' : 'text-atlas-muted'
                      }`}
                    >
                      <Calendar className="w-3 h-3" />
                      Valable jusqu’au {offer.expirationDate}
                    </p>
                  </div>

                  <button
                    onClick={() => handleOfferClick(offer)}
                    className={`px-5 py-2.5 rounded-md text-xs font-bold uppercase tracking-[0.14em] transition ${
                      isDark
                        ? 'bg-atlas-gold hover:bg-atlas-goldDark text-atlas-navy'
                        : 'bg-atlas-navy hover:bg-atlas-gold hover:text-atlas-navy text-white'
                    }`}
                  >
                    Profiter de l’offre
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Experiences & Bespoke Services */}
      <section id="experiences" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-10">
          <p className="text-[10px] uppercase tracking-[0.28em] text-atlas-goldDark font-semibold">
            L’Art de Vivre
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-atlas-navy mt-1">
            Expériences &amp; Services Sur-Mesure
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXPERIENCES.map((exp) => (
            <div
              key={exp.title}
              className="bg-white rounded-xl overflow-hidden border border-atlas-border shadow-sm grid grid-cols-1 sm:grid-cols-5"
            >
              <div className="sm:col-span-2 h-52 sm:h-auto overflow-hidden">
                <img src={exp.image} alt={exp.title} className="w-full h-full object-cover" />
              </div>
              <div className="sm:col-span-3 p-6 flex flex-col justify-center">
                <span className="text-[10px] uppercase tracking-[0.22em] text-atlas-goldDark font-semibold">
                  {exp.tag}
                </span>
                <h3 className="font-serif-display text-xl font-semibold text-atlas-navy mt-1">
                  {exp.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{exp.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20">
        <div className="mb-10">
          <p className="text-[10px] uppercase tracking-[0.28em] text-atlas-goldDark font-semibold">
            Témoignages
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-atlas-navy mt-1">
            Souvenirs Mémorables
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.author}
              className="bg-white rounded-xl p-8 border border-atlas-border shadow-sm"
            >
              <p className="font-serif-display text-lg italic text-atlas-navy leading-relaxed">
                {t.quote}
              </p>
              <footer className="mt-5 pt-4 border-t border-atlas-border flex items-center justify-between text-xs">
                <span className="font-semibold text-atlas-navy">{t.author}</span>
                <span className="text-atlas-goldDark uppercase tracking-wider">{t.stay}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Newsletter Band */}
      <section className="bg-[#0B1F44] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h3 className="font-serif-display text-2xl font-semibold">
              Recevez nos invitations saisonnières
            </h3>
            <p className="text-sm text-slate-300 mt-1">
              Soyez informé en avant-première des nouvelles offres et ouvertures Maison Atlas.
            </p>
          </div>
          {newsletterDone ? (
            <p className="text-sm text-atlas-gold font-medium">
              Merci ! Votre inscription aux invitations privées est enregistrée.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newsletterEmail.trim()) setNewsletterDone(true);
              }}
              className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="votre@email.com"
                className="px-4 py-2.5 rounded-md bg-white/10 border border-white/20 text-sm text-white placeholder-slate-400 focus:ring-2 focus:ring-atlas-gold outline-none sm:w-72"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-md bg-atlas-gold hover:bg-atlas-goldDark text-atlas-navy text-xs font-bold uppercase tracking-[0.14em] transition"
              >
                S’inscrire
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
