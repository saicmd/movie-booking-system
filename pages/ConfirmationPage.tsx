import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockBackend';
import { Booking, Show } from '../types';
import { Button } from '../components/ui/Button';
import { CheckCircle, Calendar, MapPin, Share2 } from 'lucide-react';

export const ConfirmationPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [show, setShow] = useState<Show | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!bookingId) return;
      try {
        const b = await mockApi.getBookingById(bookingId);
        if (b) {
          setBooking(b);
          const s = await mockApi.getShowById(b.showId);
          setShow(s);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [bookingId]);

  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div></div>;
  if (!booking || !show) return <div>Booking not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans py-12 px-4">
       <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden relative">
          <div className="bg-green-500 p-6 text-center text-white relative overflow-hidden">
             <div className="absolute inset-0 bg-white/10 opacity-30 pattern-dots"></div>
             <CheckCircle className="w-16 h-16 mx-auto mb-4 relative z-10" />
             <h1 className="text-2xl font-bold relative z-10">Booking Confirmed!</h1>
             <p className="opacity-90 relative z-10">Booking ID: {booking.id}</p>
          </div>

          <div className="p-6">
             <div className="flex gap-4 mb-6">
                <img src={show.image} alt="Poster" className="w-24 h-36 object-cover rounded-lg shadow-md" />
                <div>
                   <h2 className="font-bold text-xl text-gray-900">{show.name}</h2>
                   <div className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                      <span className="bg-gray-100 px-2 py-0.5 rounded text-xs border border-gray-200">{show.language}</span>
                      <span className="bg-gray-100 px-2 py-0.5 rounded text-xs border border-gray-200">2D</span>
                   </div>
                   <div className="mt-3 space-y-1 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                         <Calendar className="w-4 h-4 text-gray-400" />
                         {new Date(show.startTime).toLocaleDateString()} | {new Date(show.startTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                      </div>
                      <div className="flex items-center gap-2">
                         <MapPin className="w-4 h-4 text-gray-400" />
                         {show.venue}
                      </div>
                   </div>
                </div>
             </div>

             <div className="border-t border-dashed border-gray-300 py-6 text-center">
                <p className="text-sm text-gray-500 mb-4">Scan this QR at the entrance</p>
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=BM-${booking.id}`} 
                  alt="QR Code" 
                  className="mx-auto"
                />
                <p className="font-mono text-lg font-bold mt-4 tracking-widest">{booking.seatIndices.length} Seats</p>
             </div>

             <div className="grid grid-cols-2 gap-4 mt-4">
                <Button variant="secondary" onClick={() => navigate('/')}>Home</Button>
                <Button onClick={() => window.print()}>Print Ticket</Button>
             </div>
          </div>
          
          {/* Perforation effect */}
          <div className="absolute top-[200px] -left-3 w-6 h-6 bg-gray-50 rounded-full"></div>
          <div className="absolute top-[200px] -right-3 w-6 h-6 bg-gray-50 rounded-full"></div>
       </div>
    </div>
  );
};