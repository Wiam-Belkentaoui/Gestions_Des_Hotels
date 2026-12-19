import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { MaisonAtlasLogo } from './components/MaisonAtlasLogo';
import { HomePage } from './pages/HomePage';
import { HotelsPage } from './pages/HotelsPage';
import { HotelDetailPage } from './pages/HotelDetailPage';
import { AuthPage } from './pages/AuthPage';
import { ClientDashboardPage } from './pages/ClientDashboardPage';
import { HotelierDashboardPage } from './pages/HotelierDashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-white text-black">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/hotels" element={<HotelsPage />} />
              <Route path="/hotels/:id" element={<HotelDetailPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/client" element={<ClientDashboardPage />} />
              <Route path="/hotelier" element={<HotelierDashboardPage />} />
            </Routes>
          </div>
          <footer className="bg-[#0B1F44] text-slate-300 border-t border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
              <div className="flex flex-col items-start">
                <MaisonAtlasLogo variant="light" compact />
                <p className="mt-3 leading-relaxed text-slate-400">
                  Plateforme microservices de gestion hôtelière : hôtels &amp; riads d’exception de
                  Marrakech à Tanger.
                </p>
              </div>
              <div>
                <p className="text-white font-semibold uppercase tracking-widest mb-3">Destinations</p>
                <ul className="space-y-2">
                  <li><Link to="/hotels?city=Marrakech" className="hover:text-atlas-gold">Marrakech</Link></li>
                  <li><Link to="/hotels?city=Agadir" className="hover:text-atlas-gold">Agadir</Link></li>
                  <li><Link to="/hotels?city=F%C3%A8s" className="hover:text-atlas-gold">Fès Médina</Link></li>
                  <li><Link to="/hotels?city=Tanger" className="hover:text-atlas-gold">Tanger</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-white font-semibold uppercase tracking-widest mb-3">Navigation</p>
                <ul className="space-y-2">
                  <li><Link to="/" className="hover:text-atlas-gold">Accueil</Link></li>
                  <li><Link to="/hotels" className="hover:text-atlas-gold">Nos Hôtels</Link></li>
                  <li><Link to="/client" className="hover:text-atlas-gold">Mon Espace Client</Link></li>
                  <li><Link to="/hotelier" className="hover:text-atlas-gold">Espace Hôtelier</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-white font-semibold uppercase tracking-widest mb-3">Contact</p>
                <p>Avenue Mohammed VI, Marrakech</p>
                <p className="mt-1">contact@maisonatlas.ma</p>
                <p className="mt-1">+212 524 00 00 00</p>
              </div>
            </div>
            <div className="border-t border-white/10 py-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>© {new Date().getFullYear()} Maison Atlas — Architecture Microservices Spring Boot, Spring Batch, RabbitMQ &amp; React</span>
              <span className="font-serif-display italic text-atlas-gold text-sm">Stay Extraordinary.</span>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
