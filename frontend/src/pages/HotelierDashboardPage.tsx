import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Building2,
  Eye,
  FileBarChart2,
  Play,
  Plus,
  Tag,
  Trash2,
  TrendingUp,
  Edit3,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { batchApi, hotelApi, offerApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { BatchReport, Hotel, HotelierStats, Offer } from '../types';

export function HotelierDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'hotels' | 'offers' | 'batch'>('hotels');
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [stats, setStats] = useState<HotelierStats | null>(null);
  const [reports, setReports] = useState<BatchReport[]>([]);
  const [batchMsg, setBatchMsg] = useState('');
  const [busyBatch, setBusyBatch] = useState(false);

  // Hotel form modal
  const [showHotelForm, setShowHotelForm] = useState(false);
  const [editingHotelId, setEditingHotelId] = useState<number | null>(null);
  const [hotelForm, setHotelForm] = useState({
    name: '',
    city: 'Marrakech',
    region: 'Marrakech-Safi',
    address: '',
    description: '',
    stars: 4,
    pricePerNight: 1200,
    totalRooms: 20,
    availableRooms: 20,
    imageUrl: '',
    amenities: 'Piscine, Wi-Fi, Spa',
  });

  // Offer form modal
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerHotelId, setOfferHotelId] = useState<number | ''>('');
  const [offerForm, setOfferForm] = useState({
    title: '',
    description: '',
    originalPrice: 1200,
    discountedPrice: 890,
    startDate: new Date().toISOString().split('T')[0],
    expirationDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
  });

  const loadData = async () => {
    try {
      const [h, o, s, r] = await Promise.all([
        hotelApi.getMyHotels(),
        offerApi.getMyOffers(),
        hotelApi.getStats(),
        batchApi.getReports(),
      ]);
      setHotels(h);
      setOffers(o);
      setStats(s);
      setReports(r);
      if (h.length > 0 && offerHotelId === '') {
        setOfferHotelId(h[0].id);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (user && (user.role === 'HOTELIER' || user.role === 'ADMIN')) {
      loadData();
    }
  }, [user?.id]);

  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== 'HOTELIER' && user.role !== 'ADMIN') return <Navigate to="/client" replace />;

  const openNewHotel = () => {
    setEditingHotelId(null);
    setHotelForm({
      name: '',
      city: 'Marrakech',
      region: 'Marrakech-Safi',
      address: '',
      description: '',
      stars: 4,
      pricePerNight: 1200,
      totalRooms: 20,
      availableRooms: 20,
      imageUrl: '',
      amenities: 'Piscine, Wi-Fi, Spa',
    });
    setShowHotelForm(true);
  };

  const openEditHotel = (h: Hotel) => {
    setEditingHotelId(h.id);
    setHotelForm({
      name: h.name,
      city: h.city,
      region: h.region,
      address: h.address,
      description: h.description || '',
      stars: h.stars,
      pricePerNight: h.pricePerNight,
      totalRooms: h.totalRooms,
      availableRooms: h.availableRooms,
      imageUrl: h.imageUrl || '',
      amenities: h.amenities || '',
    });
    setShowHotelForm(true);
  };

  const handleSaveHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingHotelId) {
        await hotelApi.update(editingHotelId, hotelForm);
      } else {
        await hotelApi.create(hotelForm);
      }
      setShowHotelForm(false);
      await loadData();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Erreur lors de l'enregistrement de l'hôtel.");
    }
  };

  const handleDeleteHotel = async (id: number) => {
    if (!window.confirm('Supprimer cet hôtel et toutes ses offres ?')) return;
    await hotelApi.remove(id);
    await loadData();
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerHotelId) return;
    try {
      await offerApi.create(Number(offerHotelId), offerForm);
      setShowOfferForm(false);
      await loadData();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Erreur lors de la publication de l'offre.");
    }
  };

  const handleDeleteOffer = async (id: number) => {
    if (!window.confirm('Supprimer cette offre ?')) return;
    await offerApi.remove(id);
    await loadData();
  };

  const runExpireBatch = async () => {
    setBusyBatch(true);
    setBatchMsg('');
    try {
      const res = await batchApi.expireOffers();
      setBatchMsg(`Job expireOffersJob terminé (${res.status}) : ${res.expiredCount} offre(s) passée(s) en EXPIRED.`);
      await loadData();
    } catch {
      setBatchMsg("Erreur lors de l'exécution du job expireOffersJob.");
    } finally {
      setBusyBatch(false);
    }
  };

  const runReportBatch = async () => {
    setBusyBatch(true);
    setBatchMsg('');
    try {
      const res = await batchApi.generateReport();
      setBatchMsg(`Job offerStatsReportJob terminé (${res.status}) : rapport généré avec succès.`);
      await loadData();
    } catch {
      setBatchMsg("Erreur lors de l'exécution du job offerStatsReportJob.");
    } finally {
      setBusyBatch(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Tableau de bord Hôtelier</h1>
          <p className="text-slate-600 mt-1">
            Gérez vos établissements, publiez vos offres et pilotez les traitements Spring Batch.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openNewHotel}
            className="px-4 py-2 rounded-lg bg-atlas-navy hover:bg-atlas-navyLight text-white text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4 text-atlas-gold" /> Nouvel hôtel
          </button>
          <button
            onClick={() => setShowOfferForm(true)}
            disabled={hotels.length === 0}
            className="px-4 py-2 rounded-lg bg-atlas-gold hover:bg-atlas-goldDark text-atlas-navy text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 shadow-sm disabled:opacity-50 transition"
          >
            <Tag className="w-4 h-4" /> Publier une offre
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Hôtels gérés</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalHotels}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Offres actives</p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              {stats.activeOffers}{' '}
              <span className="text-xs font-normal text-slate-400">/ {stats.totalOffers}</span>
            </p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-blue-600" /> Consultations
            </p>
            <p className="text-2xl font-extrabold text-blue-700 mt-1">{stats.totalViews}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Réservations offres</p>
            <p className="text-2xl font-extrabold text-orange-700 mt-1">{stats.totalBookings}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm col-span-2 lg:col-span-1">
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Conversion
            </p>
            <p className="text-2xl font-extrabold text-indigo-700 mt-1">{stats.conversionRate}%</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setTab('hotels')}
          className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold flex items-center gap-2 ${
            tab === 'hotels' ? 'bg-atlas-navy text-atlas-gold shadow' : 'bg-white border border-atlas-border text-slate-600'
          }`}
        >
          <Building2 className="w-4 h-4" /> Mes Hôtels ({hotels.length})
        </button>
        <button
          onClick={() => setTab('offers')}
          className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold flex items-center gap-2 ${
            tab === 'offers' ? 'bg-atlas-gold text-atlas-navy shadow' : 'bg-white border border-atlas-border text-slate-600'
          }`}
        >
          <Tag className="w-4 h-4" /> Mes Offres &amp; Stats ({offers.length})
        </button>
        <button
          onClick={() => setTab('batch')}
          className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold flex items-center gap-2 ${
            tab === 'batch' ? 'bg-atlas-navy text-white shadow' : 'bg-white border border-atlas-border text-slate-600'
          }`}
        >
          <Cpu className="w-4 h-4" /> Traitements Spring Batch ({reports.length})
        </button>
      </div>

      {tab === 'hotels' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hotels.map((h) => (
            <div key={h.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase text-blue-700">{h.region}</span>
                  <h3 className="font-bold text-lg text-slate-900">{h.name}</h3>
                  <p className="text-xs text-slate-500">{h.city} · {h.stars}★</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEditHotel(h)}
                    className="p-2 rounded-lg text-blue-700 hover:bg-blue-50"
                    title="Modifier"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteHotel(h.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-2 line-clamp-2 flex-1">{h.description}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
                <span className="text-slate-600">
                  {h.availableRooms}/{h.totalRooms} ch. dispo.
                </span>
                <span className="font-bold text-slate-900">{h.pricePerNight} MAD/nuit</span>
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'offers' ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Offre</th>
                <th className="px-5 py-3">Hôtel</th>
                <th className="px-5 py-3">Prix</th>
                <th className="px-5 py-3">Expiration</th>
                <th className="px-5 py-3">Statut</th>
                <th className="px-5 py-3 text-right">Vues</th>
                <th className="px-5 py-3 text-right">Réservations</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {offers.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3 font-semibold text-slate-900">{o.title}</td>
                  <td className="px-5 py-3 text-slate-600">
                    {o.hotelName} ({o.hotelCity})
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-bold text-orange-700">{o.discountedPrice} MAD</span>
                    <span className="text-xs text-slate-400 line-through ml-1.5">{o.originalPrice}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{o.expirationDate}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        o.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-blue-700">{o.viewsCount}</td>
                  <td className="px-5 py-3 text-right font-semibold text-orange-700">{o.bookingsCount}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDeleteOffer(o.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h3 className="font-bold text-lg text-slate-900">Job 1 : expireOffersJob</h3>
              <p className="text-sm text-slate-600 mt-1">
                Parcourt toutes les offres <span className="font-mono text-xs">ACTIVE</span> dont la date
                d'expiration est dépassée et les marque automatiquement en{' '}
                <span className="font-mono text-xs">EXPIRED</span>.
              </p>
              <button
                onClick={runExpireBatch}
                disabled={busyBatch}
                className="mt-4 px-4 py-2 rounded-lg bg-atlas-gold hover:bg-atlas-goldDark text-atlas-navy text-xs uppercase tracking-wider font-bold flex items-center gap-2 disabled:opacity-50"
              >
                <Play className="w-4 h-4" /> Lancer l'expiration automatique
              </button>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-atlas-border shadow-sm">
              <h3 className="font-bold text-lg text-atlas-navy">Job 2 : offerStatsReportJob</h3>
              <p className="text-sm text-slate-600 mt-1">
                Calcule les indicateurs consolidés (offres actives/expirées, vues, réservations, taux de
                conversion) et sauvegarde un rapport horodaté en base MySQL.
              </p>
              <button
                onClick={runReportBatch}
                disabled={busyBatch}
                className="mt-4 px-4 py-2 rounded-lg bg-atlas-navy hover:bg-atlas-navyLight text-white text-xs uppercase tracking-wider font-bold flex items-center gap-2 disabled:opacity-50"
              >
                <FileBarChart2 className="w-4 h-4" /> Générer un rapport Batch
              </button>
            </div>
          </div>

          {batchMsg && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {batchMsg}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-x-auto">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Historique des rapports générés</h3>
            </div>
            {reports.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Aucun rapport généré. Lancez le job ci-dessus pour créer le premier.
              </div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Actives / Expirées</th>
                    <th className="px-5 py-3">Vues</th>
                    <th className="px-5 py-3">Réservations</th>
                    <th className="px-5 py-3">Conversion</th>
                    <th className="px-5 py-3">Résumé</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.map((r) => (
                    <tr key={r.id}>
                      <td className="px-5 py-3 whitespace-nowrap text-xs text-slate-600">
                        {new Date(r.reportDate).toLocaleString('fr-FR')}
                      </td>
                      <td className="px-5 py-3 font-medium">
                        {r.activeOffers} / {r.expiredOffers}
                      </td>
                      <td className="px-5 py-3">{r.totalViews}</td>
                      <td className="px-5 py-3">{r.totalBookings}</td>
                      <td className="px-5 py-3 font-semibold text-indigo-700">{r.conversionRate}%</td>
                      <td className="px-5 py-3 text-xs text-slate-600">{r.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Hotel Modal */}
      {showHotelForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveHotel}
            className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-bold text-slate-900">
              {editingHotelId ? "Modifier l'hôtel" : 'Ajouter un hôtel'}
            </h3>
            <input
              required
              placeholder="Nom de l'hôtel"
              value={hotelForm.name}
              onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Ville"
                value={hotelForm.city}
                onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Région"
                value={hotelForm.region}
                onChange={(e) => setHotelForm({ ...hotelForm, region: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              required
              placeholder="Adresse complète"
              value={hotelForm.address}
              onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={hotelForm.description}
              onChange={(e) => setHotelForm({ ...hotelForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-500">Étoiles</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={hotelForm.stars}
                  onChange={(e) => setHotelForm({ ...hotelForm, stars: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Prix / nuit (MAD)</label>
                <input
                  type="number"
                  min={1}
                  value={hotelForm.pricePerNight}
                  onChange={(e) =>
                    setHotelForm({ ...hotelForm, pricePerNight: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Chambres</label>
                <input
                  type="number"
                  min={1}
                  value={hotelForm.totalRooms}
                  onChange={(e) =>
                    setHotelForm({
                      ...hotelForm,
                      totalRooms: Number(e.target.value),
                      availableRooms: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <input
              placeholder="URL image (optionnel)"
              value={hotelForm.imageUrl}
              onChange={(e) => setHotelForm({ ...hotelForm, imageUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Équipements (séparés par virgule)"
              value={hotelForm.amenities}
              onChange={(e) => setHotelForm({ ...hotelForm, amenities: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowHotelForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm"
              >
                Annuler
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

      {/* Offer Modal */}
      {showOfferForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateOffer}
            className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-3"
          >
            <h3 className="text-lg font-bold text-slate-900">Publier une nouvelle offre</h3>
            <p className="text-xs text-slate-500">
              La publication déclenche un événement RabbitMQ via Spring AOP pour notifier les clients ayant déjà réservé cet hôtel.
            </p>
            <select
              required
              value={offerHotelId}
              onChange={(e) => setOfferHotelId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.city})
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Titre de l'offre"
              value={offerForm.title}
              onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description de l'offre"
              value={offerForm.description}
              onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-500">Prix initial (MAD)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={offerForm.originalPrice}
                  onChange={(e) =>
                    setOfferForm({ ...offerForm, originalPrice: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Prix promo (MAD)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={offerForm.discountedPrice}
                  onChange={(e) =>
                    setOfferForm({ ...offerForm, discountedPrice: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-500">Date de début</label>
                <input
                  type="date"
                  required
                  value={offerForm.startDate}
                  onChange={(e) => setOfferForm({ ...offerForm, startDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Date d'expiration</label>
                <input
                  type="date"
                  required
                  value={offerForm.expirationDate}
                  onChange={(e) => setOfferForm({ ...offerForm, expirationDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowOfferForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-orange-700 text-white text-sm font-semibold"
              >
                Publier l'offre
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
