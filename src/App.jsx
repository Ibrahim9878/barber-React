import { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { StaffSection } from './components/StaffSection';
import { ReviewsSection } from './components/ReviewsSection';
import { BookingDialog } from './components/BookingDialog';
import { FavoritesPanel } from './components/FavoritesPanel';
import { Login } from './components/Login';
import { AdminPanel } from './components/AdminPanel';
import { BarberPanel } from './components/BarberPanel';

const ROLES = {
  ADMIN: 'admin',
  BARBER: 'barber',
  CUSTOMER: 'customer'
};

export default function App() {
  const [user, setUser] = useState(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBarber, setSelectedBarber] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);

  const handleBookNow = (serviceId, barberId) => {
    if (serviceId) {
      setSelectedService(serviceId);
    }
    if (barberId) {
      setSelectedBarber(barberId);
    }
    setIsBookingOpen(true);
  };

  const toggleFavorite = (id, type) => {
    setFavorites(prev => {
      const exists = prev.find(fav => fav.id === id && fav.type === type);
      if (exists) {
        return prev.filter(fav => !(fav.id === id && fav.type === type));
      }
      return [...prev, { id, type }];
    });
  };

  const isFavorite = (id, type) => {
    return favorites.some(fav => fav.id === id && fav.type === type);
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleBackToSite = () => {
    setUser(null);
  };

  // Login View - if not logged in
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // Admin Panel View
  if (user.role === ROLES.ADMIN) {
    return (
      <AdminPanel 
        onLogout={handleLogout}
        onBackToSite={handleBackToSite}
      />
    );
  }

  // Barber Panel View
  if (user.role === ROLES.BARBER) {
    return (
      <BarberPanel 
        onLogout={handleLogout}
        onBackToSite={handleBackToSite}
      />
    );
  }

  // Customer View - Main Site
  return (
    <div className="min-h-screen bg-amber-50">
      <Header 
        onBookNow={() => handleBookNow()} 
        onToggleFavorites={() => setShowFavorites(!showFavorites)}
        favoritesCount={favorites.length}
      />
      <HeroSection onBookNow={() => handleBookNow()} />
      <ServicesSection 
        onBookService={handleBookNow} 
        toggleFavorite={toggleFavorite}
        isFavorite={isFavorite}
      />
      <StaffSection 
        onBookBarber={handleBookNow}
        toggleFavorite={toggleFavorite}
        isFavorite={isFavorite}
      />
      <ReviewsSection />
      
      <BookingDialog 
        open={isBookingOpen} 
        onOpenChange={setIsBookingOpen}
        selectedServiceId={selectedService}
        selectedBarberId={selectedBarber}
      />

      <FavoritesPanel 
        show={showFavorites}
        onClose={() => setShowFavorites(false)}
        favorites={favorites}
        onBook={handleBookNow}
        toggleFavorite={toggleFavorite}
      />
    </div>
  );
}
