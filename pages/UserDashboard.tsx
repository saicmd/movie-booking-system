import React, { useEffect, useState } from 'react';
import { mockApi } from '../services/mockBackend';
import { Show, Category } from '../types';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Star } from 'lucide-react';

export const UserDashboard: React.FC = () => {
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const { selectedCity, searchQuery } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchShows = async () => {
      setLoading(true);
      try {
        const data = await mockApi.getShows();
        // Filter out past events
        let filtered = data.filter(s => new Date(s.startTime) > new Date());
        
        // Filter by City (unless city is default Mumbai, allowing wider search for demo)
        // In real app, strict filtering. Here, strict filtering if city matches.
        if (selectedCity && selectedCity !== 'All') {
          // Allow some flexibility for demo data which might not have all cities
          filtered = filtered.filter(s => s.city === selectedCity || s.city === 'Mumbai'); 
        }

        if (searchQuery) {
          filtered = filtered.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        setShows(filtered.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()));
      } catch (err) {
        console.error('Failed to fetch shows', err);
      } finally {
        setLoading(false);
      }
    };
    fetchShows();
  }, [selectedCity, searchQuery]);

  const filteredShows = activeCategory === 'All' 
    ? shows 
    : shows.filter(s => s.category === activeCategory);

  if (loading) return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
    </div>
  );

  return (
    <div className="pb-20">
      {/* Hero Carousel (Simplified) */}
      <div className="w-full bg-gray-200 h-64 md:h-96 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 to-transparent z-10"></div>
        <img 
          src="https://assets-in.bmscdn.com/promotions/cms/creatives/1691130965495_desktop.jpg" 
          alt="Banner" 
          className="w-full h-full object-cover object-top"
          onError={(e) => e.currentTarget.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop'}
        />
        <div className="absolute bottom-10 left-4 md:left-20 z-20 text-white max-w-xl">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-lg">Premiere of the Week</h2>
          <p className="text-lg md:text-xl drop-shadow-md mb-6">Experience cinema like never before.</p>
          <Button onClick={() => window.scrollTo({top: 500, behavior: 'smooth'})}>Book Now</Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {/* Filters */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Recommended Events</h2>
          <div className="flex flex-wrap gap-2">
            {(['All', 'Movies', 'Events', 'Plays', 'Sports', 'Activities'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat 
                    ? 'bg-brand-600 text-white shadow-md' 
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-500 hover:text-brand-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filteredShows.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            No events found in {selectedCity} matching your criteria.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 md:gap-8">
            {filteredShows.map((show) => (
              <div 
                key={show.id} 
                className="group cursor-pointer flex flex-col gap-2"
                onClick={() => navigate(`/event/${show.id}`)}
              >
                {/* Poster Card */}
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-200 shadow-sm group-hover:shadow-xl transition-all duration-300">
                  <img 
                    src={show.image || 'https://placehold.co/400x600?text=No+Poster'} 
                    alt={show.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Rating Badge */}
                  {show.rating > 0 && (
                     <div className="absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-sm p-2 flex items-center justify-between text-white">
                        <div className="flex items-center gap-1 text-xs font-bold">
                           <Star className="w-3 h-3 text-brand-500 fill-brand-500" />
                           {show.rating}/10
                        </div>
                        <div className="text-[10px] text-gray-300">
                          {show.votes} Votes
                        </div>
                     </div>
                  )}
                </div>

                {/* Info */}
                <div className="mt-2">
                  <h3 className="font-bold text-gray-900 text-lg leading-tight line-clamp-1 group-hover:text-brand-600 transition-colors">
                    {show.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                    {show.venue}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {show.tags.join('/')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
