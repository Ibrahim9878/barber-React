import { useState } from 'react';
import { Star, Heart, Calendar } from 'lucide-react';

export const barbers = [
  {
    id: 'mike',
    name: 'Mike Johnson',
    specialty: 'Master Barber - Fades & Modern Styles',
    rating: 5.0,
    reviews: 124,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    experience: '12 years',
    available: true
  },
  {
    id: 'carlos',
    name: 'Carlos Rodriguez',
    specialty: 'Senior Barber - Classic Cuts & Shaves',
    rating: 4.9,
    reviews: 98,
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
    experience: '10 years',
    available: true
  },
  {
    id: 'james',
    name: 'James Williams',
    specialty: 'Barber - Beard Specialist',
    rating: 4.8,
    reviews: 76,
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop',
    experience: '7 years',
    available: false
  },
  {
    id: 'david',
    name: 'David Chen',
    specialty: 'Barber - Contemporary Styles',
    rating: 4.9,
    reviews: 82,
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
    experience: '8 years',
    available: true
  }
];

export function StaffSection({ onBookBarber, toggleFavorite, isFavorite }) {
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);

  const filteredBarbers = showOnlyAvailable 
    ? barbers.filter(b => b.available)
    : barbers;

  return (
    <section className="py-16 bg-amber-50" id="staff">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl mb-4 text-amber-950">Meet Our Team</h2>
          <p className="text-amber-800 max-w-2xl mx-auto">
            Our experienced barbers are dedicated to delivering exceptional service
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <button
            onClick={() => setShowOnlyAvailable(!showOnlyAvailable)}
            className={`px-4 py-2 rounded-md transition-colors flex items-center ${
              showOnlyAvailable 
                ? 'bg-amber-700 hover:bg-amber-800 text-white' 
                : 'border border-amber-300 text-amber-900 hover:bg-amber-50'
            }`}
          >
            <Calendar className="w-4 h-4 mr-2" />
            {showOnlyAvailable ? 'Showing Available' : 'Show Available Only'}
          </button>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredBarbers.map((barber) => (
            <div key={barber.id} className="border border-amber-200 rounded-lg bg-white hover:shadow-lg transition-shadow p-6">
              <div className="relative aspect-square rounded-lg overflow-hidden mb-4">
                <img 
                  src={barber.image}
                  alt={barber.name}
                  className="w-full h-full object-cover"
                />
                {barber.available ? (
                  <span className="absolute top-2 right-2 px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded-md">
                    Available
                  </span>
                ) : (
                  <span className="absolute top-2 right-2 px-2 py-1 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded-md">
                    Busy
                  </span>
                )}
                <button
                  onClick={() => toggleFavorite(barber.id, 'barber')}
                  className="absolute top-2 left-2 p-2 bg-white/80 hover:bg-white text-amber-700 rounded-md transition-colors"
                >
                  <Heart 
                    className={`w-5 h-5 ${isFavorite(barber.id, 'barber') ? 'fill-amber-600 text-amber-600' : ''}`}
                  />
                </button>
              </div>
              <h3 className="text-xl mb-1 text-amber-950">{barber.name}</h3>
              <p className="text-sm text-amber-700 mb-2">{barber.specialty}</p>
              <p className="text-xs text-amber-600 mb-3">{barber.experience} experience</p>
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span className="text-sm text-amber-900">{barber.rating} ({barber.reviews} reviews)</span>
              </div>
              <button 
                onClick={() => onBookBarber(null, barber.id)}
                className={`w-full px-4 py-2 rounded-md transition-colors ${
                  barber.available 
                    ? 'bg-amber-700 hover:bg-amber-800 text-white' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
                disabled={!barber.available}
              >
                {barber.available ? 'Book Now' : 'Not Available'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
