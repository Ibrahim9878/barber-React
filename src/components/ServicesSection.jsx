import { useState } from 'react';
import { Clock, Heart, Filter } from 'lucide-react';

export const services = [
  {
    id: 'haircut',
    name: 'Signature Haircut',
    description: 'Classic cut with clipper and scissor work, including consultation and styling',
    duration: 45,
    price: 35,
    category: 'haircut',
    popular: true
  },
  {
    id: 'beard-trim',
    name: 'Beard Trim & Shape',
    description: 'Professional beard trimming and shaping with hot towel treatment',
    duration: 30,
    price: 25,
    category: 'beard',
    popular: false
  },
  {
    id: 'haircut-beard',
    name: 'Haircut & Beard Combo',
    description: 'Complete grooming package with haircut and beard service',
    duration: 60,
    price: 55,
    category: 'combo',
    popular: true
  },
  {
    id: 'hot-shave',
    name: 'Hot Towel Shave',
    description: 'Traditional straight razor shave with hot towel and premium products',
    duration: 45,
    price: 40,
    category: 'shave',
    popular: false
  },
  {
    id: 'kids-cut',
    name: 'Kids Haircut',
    description: 'Haircut for children 12 and under',
    duration: 30,
    price: 25,
    category: 'haircut',
    popular: false
  },
  {
    id: 'lineup',
    name: 'Shape Up / Line Up',
    description: 'Edge up and line work to freshen your look',
    duration: 20,
    price: 20,
    category: 'haircut',
    popular: false
  }
];

export function ServicesSection({ onBookService, toggleFavorite, isFavorite }) {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  const categories = [
    { value: 'all', label: 'All Services' },
    { value: 'haircut', label: 'Haircuts' },
    { value: 'beard', label: 'Beard' },
    { value: 'shave', label: 'Shaves' },
    { value: 'combo', label: 'Combos' }
  ];

  const filteredServices = services
    .filter(service => filter === 'all' || service.category === filter)
    .sort((a, b) => {
      if (sortBy === 'popular') return b.popular - a.popular;
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'duration') return a.duration - b.duration;
      return 0;
    });

  return (
    <section className="py-16 bg-white" id="services">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl mb-4 text-amber-950">Our Services</h2>
          <p className="text-amber-800 max-w-2xl mx-auto">
            Choose from our range of premium grooming services
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-amber-700" />
            {categories.map(cat => (
              <button
                key={cat.value}
                onClick={() => setFilter(cat.value)}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  filter === cat.value 
                    ? 'bg-amber-700 hover:bg-amber-800 text-white' 
                    : 'border border-amber-300 text-amber-900 hover:bg-amber-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-amber-700">Sort by:</span>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-amber-300 rounded-md px-3 py-1 text-sm bg-white text-amber-900"
            >
              <option value="popular">Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="duration">Duration</option>
            </select>
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div key={service.id} className="flex flex-col border border-amber-200 rounded-lg bg-white hover:shadow-lg transition-shadow p-6">
              <div className="mb-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-amber-950 mb-2">{service.name}</h3>
                    {service.popular && (
                      <span className="inline-block px-2 py-1 text-xs bg-amber-600 hover:bg-amber-700 text-white rounded-md">Popular</span>
                    )}
                  </div>
                  <button
                    onClick={() => toggleFavorite(service.id, 'service')}
                    className="p-2 text-amber-700 hover:bg-amber-50 rounded-md transition-colors"
                  >
                    <Heart 
                      className={`w-5 h-5 ${isFavorite(service.id, 'service') ? 'fill-amber-600 text-amber-600' : ''}`}
                    />
                  </button>
                </div>
                <p className="text-amber-700 text-sm mb-4">{service.description}</p>
              </div>
              <div className="flex-1 mb-4">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <Clock className="w-4 h-4" />
                  <span>{service.duration} min</span>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-amber-100 pt-4">
                <span className="text-2xl text-amber-900">${service.price}</span>
                <button 
                  onClick={() => onBookService(service.id)} 
                  className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-md transition-colors"
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
