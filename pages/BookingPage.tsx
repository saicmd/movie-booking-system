import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockBackend';
import { Show, Booking, BookingStatus } from '../types';
import { Button } from '../components/ui/Button';

// Utility for formatting currency
const formatMoney = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

export const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [show, setShow] = useState<Show | null>(null);
  const [occupiedSeats, setOccupiedSeats] = useState<Set<number>>(new Set());
  const [selectedSeats, setSelectedSeats] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  // Fetch data
  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      const showData = await mockApi.getShowById(id);
      if (!showData) {
        navigate('/'); // Redirect if invalid ID
        return;
      }
      setShow(showData);

      const bookings = await mockApi.getBookingsForShow(id);
      const occupied = new Set<number>();
      bookings.forEach(b => b.seatIndices.forEach(s => occupied.add(s)));
      setOccupiedSeats(occupied);
    } catch (err) {
      setError("Failed to load show details.");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadData();
    // Bonus: Polling for live updates
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  const toggleSeat = (index: number) => {
    if (occupiedSeats.has(index)) return;
    
    const newSelected = new Set(selectedSeats);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      // Max 10 seats
      if (newSelected.size >= 10) {
        alert("You can only select up to 10 seats.");
        return;
      }
      newSelected.add(index);
    }
    setSelectedSeats(newSelected);
  };

  const handleBooking = async () => {
    if (!show || selectedSeats.size === 0) return;
    setBookingLoading(true);
    setError(null);

    try {
      await mockApi.createBooking(show.id, Array.from(selectedSeats));
      setSuccess(true);
      setSelectedSeats(new Set());
      await loadData(); // Refresh to show occupied
    } catch (err: any) {
      setError(err.message || "Booking failed due to concurrency. Please try again.");
      // Refresh data to show which seat was taken
      await loadData();
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div></div>;
  if (!show) return null;

  const totalCost = show.price * selectedSeats.size;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
         <span className="cursor-pointer hover:text-brand-500" onClick={() => navigate('/')}>Home</span>
         <span>/</span>
         <span className="cursor-pointer hover:text-brand-500" onClick={() => navigate(`/event/${show.id}`)}>{show.name}</span>
         <span>/</span>
         <span>Seat Selection</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Seat Grid */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-1">{show.venue}</h2>
          <p className="text-gray-500 mb-8 text-sm">{show.city} • {new Date(show.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
          
          {/* Screen indicator */}
          <div className="w-full h-8 flex items-center justify-center mb-10">
             <div className="w-3/4 h-full border-t-4 border-gray-300 rounded-t-[50%] flex items-start justify-center text-gray-400 text-xs pt-2 tracking-widest uppercase">
                Screen This Way
             </div>
          </div>

          <div className="flex justify-center">
            <div className="grid gap-3" style={{ 
              gridTemplateColumns: `repeat(${show.totalSeats > 20 ? 8 : 4}, minmax(0, 1fr))` 
            }}>
              {Array.from({ length: show.totalSeats }).map((_, i) => {
                const isOccupied = occupiedSeats.has(i);
                const isSelected = selectedSeats.has(i);
                
                return (
                  <button
                    key={i}
                    onClick={() => toggleSeat(i)}
                    disabled={isOccupied}
                    className={`
                      w-8 h-8 sm:w-10 sm:h-10 rounded text-xs font-semibold shadow-sm transition-all duration-200
                      ${isOccupied 
                        ? 'bg-gray-200 text-gray-300 cursor-not-allowed' 
                        : isSelected 
                          ? 'bg-green-500 text-white shadow-green-500/40 transform scale-110' 
                          : 'bg-white border border-green-500 text-green-600 hover:bg-green-50'
                      }
                    `}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-12 flex justify-center gap-6 border-t pt-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded border border-green-500"></div>
              <span className="text-sm text-gray-600">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-500"></div>
              <span className="text-sm text-gray-600">Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gray-200"></div>
              <span className="text-sm text-gray-600">Sold</span>
            </div>
          </div>
        </div>

        {/* Right: Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 mb-4 tracking-tight text-red-600 uppercase">Booking Summary</h3>
            
            <div className="space-y-4 text-sm text-gray-600 pb-6 border-b border-gray-100">
              <div className="flex justify-between font-medium text-gray-900">
                <span>{show.name}</span>
              </div>
              <div className="flex justify-between">
                 <span>{show.language} • {show.category}</span>
              </div>
              <div className="flex justify-between">
                <span>{show.venue}, {show.city}</span>
              </div>
              <div className="flex justify-between mt-4">
                 <span>Seats ({selectedSeats.size})</span>
                 <span className="font-bold">{Array.from(selectedSeats).map(s => s+1).join(', ')}</span>
              </div>
            </div>

            <div className="py-6 bg-yellow-50/50 -mx-6 px-6">
              <div className="flex justify-between items-center text-lg font-bold text-gray-900">
                <span>Total Amount</span>
                <span>{formatMoney(totalCost)}</span>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg">
                {error}
              </div>
            )}

            {success ? (
               <div className="mb-4 p-4 bg-green-50 border border-green-100 text-green-700 text-sm rounded-lg text-center">
                 <p className="font-bold text-lg mb-1">Booking Confirmed!</p>
                 <div className="my-2 bg-white p-2 rounded border border-green-200">
                   <img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=BOOKING-${show.id}-${Date.now()}`} alt="QR" className="mx-auto" />
                 </div>
                 <Button className="mt-4 w-full" onClick={() => navigate('/')}>
                   Browse More
                 </Button>
               </div>
            ) : (
              <Button 
                onClick={handleBooking} 
                disabled={selectedSeats.size === 0} 
                isLoading={bookingLoading}
                className="w-full h-12 text-base bg-red-500 hover:bg-red-600 shadow-red-500/25"
              >
                {bookingLoading ? 'Processing...' : `Proceed to Pay ${formatMoney(totalCost)}`}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
