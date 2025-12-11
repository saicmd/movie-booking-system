import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockBackend';
import { Show } from '../types';
import { Button } from '../components/ui/Button';
import { Star, Calendar, Clock, MapPin, Share2 } from 'lucide-react';

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [show, setShow] = useState<Show | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadShow = async () => {
      if (!id) return;
      try {
        const data = await mockApi.getShowById(id);
        setShow(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadShow();
  }, [id]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: show?.name || 'Check this out!',
          text: `Book tickets for ${show?.name} on BookMyShow Clone!`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div></div>;
  if (!show) return <div className="text-center py-20">Event not found</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Dynamic Background Banner */}
      <div className="relative w-full h-[480px] bg-slate-900 overflow-hidden">
         {/* Background Image with Blur */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 blur-sm scale-110"
          style={{ backgroundImage: `url(${show.banner || show.image})` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent"></div>

        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-8">
          
          {/* Poster Image */}
          <div className="hidden md:block w-64 h-96 flex-shrink-0 rounded-lg overflow-hidden shadow-2xl z-10 border border-white/10">
            <img 
              src={show.image} 
              alt={show.name} 
              className="w-full h-full object-cover"
            />
            <div className="bg-black text-white text-center py-1 text-xs">
              In cinemas
            </div>
          </div>

          {/* Details Content */}
          <div className="flex-1 text-white py-8 z-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">{show.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-2 text-xl font-bold">
                <Star className="w-6 h-6 text-brand-500 fill-brand-500" />
                {show.rating}/10
              </div>
              <div className="text-sm text-gray-300 bg-white/10 px-2 py-1 rounded">
                {show.votes} Votes
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mb-6">
               <span className="bg-white text-black px-2 py-0.5 rounded text-sm font-medium">2D</span>
               <span className="bg-white text-black px-2 py-0.5 rounded text-sm font-medium">{show.language}</span>
            </div>

            <div className="flex gap-6 text-sm md:text-base text-gray-300 mb-8 font-medium">
              <div className="flex items-center gap-1">
                {show.duration}
              </div>
              <span className="text-gray-600">•</span>
              <div className="flex items-center gap-1">
                {show.tags.join(', ')}
              </div>
              <span className="text-gray-600">•</span>
              <div className="flex items-center gap-1">
                {new Date(show.startTime).toLocaleDateString()}
              </div>
            </div>

            <Button 
              onClick={() => navigate(`/booking/${show.id}`)}
              className="h-12 px-10 text-lg bg-brand-500 hover:bg-brand-600 border-none rounded-lg"
            >
              Book Tickets
            </Button>
          </div>

          {/* Share Button */}
          <button 
            onClick={handleShare}
            className="absolute top-8 right-8 text-white/80 hover:text-white cursor-pointer bg-white/10 p-2 rounded-full backdrop-blur-sm transition-all hover:bg-white/20"
          >
             <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* About Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-3">
             <h3 className="text-2xl font-bold text-gray-900 mb-4">About the Event</h3>
             <p className="text-gray-700 leading-relaxed mb-8 whitespace-pre-line">
               {show.description}
             </p>
             
             <hr className="border-gray-200 mb-8" />
             
             <h3 className="text-2xl font-bold text-gray-900 mb-4">Venue</h3>
             <div className="flex items-start gap-3 text-gray-700">
               <MapPin className="w-5 h-5 mt-1 text-gray-400" />
               <div>
                 <p className="font-medium text-lg">{show.venue}</p>
                 <p className="text-gray-500">{show.city}</p>
               </div>
             </div>
          </div>
          
          <div className="md:col-span-1">
             {/* Ad Space or Offers */}
             <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4 mb-4">
                <h4 className="font-bold text-yellow-800 mb-2">Offers</h4>
                <ul className="text-sm text-yellow-700 space-y-2">
                   <li>• 10% off on credit cards</li>
                   <li>• Buy 1 Get 1 on Tuesdays</li>
                </ul>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};