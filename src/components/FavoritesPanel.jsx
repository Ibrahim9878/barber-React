import { X, Heart } from 'lucide-react';
import { services } from './ServicesSection';
import { barbers } from './StaffSection';

export function FavoritesPanel({ show, onClose, favorites, onBook, toggleFavorite }) {
  const favoriteServices = favorites
    .filter(fav => fav.type === 'service')
    .map(fav => services.find(s => s.id === fav.id))
    .filter(Boolean);

  const favoriteBarbers = favorites
    .filter(fav => fav.type === 'barber')
    .map(fav => barbers.find(b => b.id === fav.id))
    .filter(Boolean);

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-amber-200">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 fill-amber-600 text-amber-600" />
            <h2 className="text-2xl text-amber-950">Your Favorites</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-amber-50 rounded-md transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {favorites.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="w-16 h-16 mx-auto mb-4 text-amber-300" />
              <p className="text-amber-700">No favorites yet. Start adding your preferred services and barbers!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {favoriteServices.length > 0 && (
                <div>
                  <h3 className="text-xl mb-4 text-amber-950">Favorite Services</h3>
                  <div className="grid gap-4">
                    {favoriteServices.map((service) => (
                      <div key={service.id} className="border border-amber-200 rounded-lg bg-white p-6">
                        <div className="mb-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="text-xl font-semibold text-amber-950 mb-1">{service.name}</h3>
                              <p className="text-sm text-amber-700">{service.description}</p>
                            </div>
                            <button
                              onClick={() => toggleFavorite(service.id, 'service')}
                              className="p-2 text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                            >
                              <Heart className="w-5 h-5 fill-amber-600" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between border-t border-amber-100 pt-4">
                          <span className="text-xl text-amber-900">${service.price}</span>
                          <button
                            onClick={() => {
                              onBook(service.id);
                              onClose();
                            }}
                            className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-md transition-colors"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {favoriteBarbers.length > 0 && (
                <div>
                  <h3 className="text-xl mb-4 text-amber-950">Favorite Barbers</h3>
                  <div className="grid gap-4">
                    {favoriteBarbers.map((barber) => (
                      <div key={barber.id} className="border border-amber-200 rounded-lg bg-white p-6">
                        <div className="flex items-center gap-4">
                          <img 
                            src={barber.image} 
                            alt={barber.name}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="text-amber-950 font-semibold">{barber.name}</h4>
                            <p className="text-sm text-amber-700">{barber.specialty}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleFavorite(barber.id, 'barber')}
                              className="p-2 text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                            >
                              <Heart className="w-5 h-5 fill-amber-600" />
                            </button>
                            <button
                              onClick={() => {
                                onBook(null, barber.id);
                                onClose();
                              }}
                              className={`px-4 py-2 rounded-md transition-colors ${
                                barber.available
                                  ? 'bg-amber-700 hover:bg-amber-800 text-white'
                                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              }`}
                              disabled={!barber.available}
                            >
                              Book
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
