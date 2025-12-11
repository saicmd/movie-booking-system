import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockBackend';
import { Show, Booking, BookingStatus } from '../types';
import { Button } from '../components/ui/Button';
import { ChevronLeft, Pencil, X } from 'lucide-react';

interface SeatLayout {
  id: string; 
  index: number; 
  label: string; 
  status: 'available' | 'occupied' | 'selected';
}

interface RowLayout {
  name: string; 
  seats: (SeatLayout | null)[]; 
}

interface TierLayout {
  name: string; 
  price: number;
  rows: RowLayout[];
}

const formatMoney = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

export const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [show, setShow] = useState<Show | null>(null);
  const [occupiedSeats, setOccupiedSeats] = useState<Set<number>>(new Set());
  const [selectedSeats, setSelectedSeats] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [quantityModalOpen, setQuantityModalOpen] = useState(true);
  const [ticketCount, setTicketCount] = useState(2);
  
  // Fetch data
  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      const showData = await mockApi.getShowById(id);
      if (!showData) {
        navigate('/');
        return;
      }
      setShow(showData);

      const bookings = await mockApi.getBookingsForShow(id);
      const occupied = new Set<number>();
      bookings.forEach(b => b.seatIndices.forEach(s => occupied.add(s)));
      setOccupiedSeats(occupied);
    } catch (err) {
      console.error("Failed to load details");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  // Layout Generation
  const tiers = useMemo<TierLayout[]>(() => {
    if (!show) return [];

    const totalSeats = show.totalSeats;
    
    if (totalSeats < 20) {
      const rows: RowLayout[] = [];
      const seatsPerRow = 4;
      const numRows = Math.ceil(totalSeats / seatsPerRow);
      let currentIndex = 0;
      for (let r = 0; r < numRows; r++) {
        const rowSeats: (SeatLayout | null)[] = [];
        const rowName = String.fromCharCode(65 + r); 
        for (let s = 0; s < seatsPerRow; s++) {
          if (currentIndex >= totalSeats) break;
          if (s === 2) rowSeats.push(null);
          rowSeats.push({
            id: `${rowName}-${s}`,
            index: currentIndex,
            label: `${s + 1}`,
            status: occupiedSeats.has(currentIndex) ? 'occupied' : selectedSeats.has(currentIndex) ? 'selected' : 'available'
          });
          currentIndex++;
        }
        rows.push({ name: rowName, seats: rowSeats });
      }
      return [{ name: 'Standard', price: show.price, rows: rows.reverse() }];
    }

    const primeCount = Math.floor(totalSeats * 0.4);
    const classicCount = totalSeats - primeCount;
    
    const createRows = (startIndex: number, count: number, startRowChar: string, seatsPerRow = 16): RowLayout[] => {
      const rows: RowLayout[] = [];
      let currentIndex = startIndex;
      let rowChar = startRowChar.charCodeAt(0);
      while (currentIndex < startIndex + count) {
        const remaining = (startIndex + count) - currentIndex;
        const currentRowLen = Math.min(seatsPerRow, remaining);
        const rowName = String.fromCharCode(rowChar);
        const rowSeats: (SeatLayout | null)[] = [];
        for (let i = 0; i < currentRowLen; i++) {
           if (i === 4 || i === 12) rowSeats.push(null);
           rowSeats.push({
             id: `${rowName}-${i}`,
             index: currentIndex,
             label: `${i + 1}`,
             status: occupiedSeats.has(currentIndex) ? 'occupied' : selectedSeats.has(currentIndex) ? 'selected' : 'available'
           });
           currentIndex++;
        }
        rows.push({ name: rowName, seats: rowSeats });
        rowChar--; 
      }
      return rows;
    };

    const primePrice = show.price + 50; 
    const primeRows = createRows(classicCount, primeCount, String.fromCharCode(65 + Math.ceil(totalSeats/16) - 1));
    const classicRows = createRows(0, classicCount, primeRows.length > 0 ? String.fromCharCode(primeRows[primeRows.length-1].name.charCodeAt(0) - 1) : 'H');

    return [
      { name: 'Prime', price: primePrice, rows: primeRows },
      { name: 'Classic', price: show.price, rows: classicRows }
    ];
  }, [show, occupiedSeats, selectedSeats]);

  const toggleSeat = (index: number) => {
    if (occupiedSeats.has(index)) return;
    
    const newSelected = new Set(selectedSeats);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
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
    
    try {
      const booking = await mockApi.createBooking(show.id, Array.from(selectedSeats));
      navigate(`/payment/${booking.id}`);
    } catch (err: any) {
      alert(err.message);
      await loadData();
    } finally {
      setBookingLoading(false);
    }
  };

  const clearSelection = () => {
    if (window.confirm("Are you sure you want to clear your selected seats?")) {
      setSelectedSeats(new Set());
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div></div>;
  if (!show) return null;

  let totalPrice = 0;
  selectedSeats.forEach(idx => {
    for (const tier of tiers) {
       for (const row of tier.rows) {
          if (row.seats.some(s => s && s.index === idx)) {
             totalPrice += tier.price;
          }
       }
    }
  });

  return (
    <div className="bg-white min-h-screen flex flex-col font-sans relative">
      {/* Quantity Modal */}
      {quantityModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm animate-pop">
           <div className="bg-white rounded-lg p-6 w-full max-w-sm text-center shadow-xl">
              <h3 className="text-lg font-bold mb-6">How many seats?</h3>
              <div className="relative mb-8">
                 <img src="https://cdn-icons-png.flaticon.com/512/3063/3063822.png" alt="Scooter" className="w-24 h-24 mx-auto opacity-80" />
              </div>
              <div className="flex justify-center gap-2 mb-8">
                 {[1,2,3,4,5,6,7,8].map(num => (
                    <button 
                      key={num}
                      onClick={() => setTicketCount(num)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${ticketCount === num ? 'bg-brand-500 text-white scale-110 shadow-lg' : 'hover:bg-gray-100'}`}
                    >
                       {num}
                    </button>
                 ))}
              </div>
              <Button onClick={() => setQuantityModalOpen(false)} className="w-full">Select {ticketCount} Seats</Button>
           </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
              <ChevronLeft className="w-6 h-6 text-gray-700" />
            </button>
            <div>
              <h1 className="text-base font-medium text-gray-900 leading-tight flex items-center gap-2">
                {show.name}
                <span className="text-xs font-normal text-gray-500 border border-gray-300 rounded-sm px-1">UA</span>
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {show.venue} | {new Date(show.startTime).toLocaleDateString()} | {new Date(show.startTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
              </p>
            </div>
          </div>
          <Button variant="secondary" onClick={() => setQuantityModalOpen(true)} className="hidden sm:flex items-center gap-2 h-8 text-xs px-3">
            <Pencil className="w-3 h-3" /> {ticketCount} Tickets
          </Button>
        </div>
        
        {/* Time Slots Bar */}
        <div className="bg-gray-50 border-t border-gray-100 py-3 overflow-x-auto">
           <div className="max-w-4xl mx-auto px-4 flex gap-3">
              <button className="flex-shrink-0 bg-green-500 text-white px-6 py-1.5 rounded text-xs font-medium shadow-sm transition-transform hover:scale-105">
                 {new Date(show.startTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
              </button>
              <button className="flex-shrink-0 bg-white border border-gray-300 text-green-600 px-6 py-1.5 rounded text-xs font-medium hover:bg-green-50">
                 10:45 PM
              </button>
              <button className="flex-shrink-0 bg-white border border-gray-300 text-green-600 px-6 py-1.5 rounded text-xs font-medium hover:bg-green-50">
                 11:30 PM
              </button>
           </div>
        </div>
      </header>

      {/* Main Seat Layout */}
      <main className="flex-1 overflow-y-auto bg-gray-50 py-8 px-2 pb-32">
        <div className="max-w-4xl mx-auto bg-white shadow-sm rounded-lg p-6 sm:p-10 border border-gray-100 min-h-[600px]">
          
          {tiers.map((tier) => (
            <div key={tier.name} className="mb-10">
              <div className="text-xs text-gray-500 mb-4 font-medium uppercase tracking-wide border-b border-gray-100 pb-2 flex justify-between">
                <span>{formatMoney(tier.price)} {tier.name}</span>
                <span>{tier.name === 'Prime' ? 'Premium' : 'Standard'}</span>
              </div>
              
              <div className="flex flex-col gap-3">
                {tier.rows.map((row) => (
                  <div key={row.name} className="flex items-center justify-center gap-4 sm:gap-8">
                    <div className="w-4 text-xs text-gray-400 font-medium text-right">{row.name}</div>
                    <div className="flex gap-1.5 sm:gap-2">
                      {row.seats.map((seat, idx) => {
                        if (!seat) return <div key={`gap-${idx}`} className="w-4 sm:w-6" />; 
                        
                        const isPrime = tier.name === 'Prime';
                        let seatStyle = "";
                        if (seat.status === 'occupied') {
                           seatStyle = "bg-gray-200 border-gray-200 text-gray-300 cursor-not-allowed";
                        } else if (seat.status === 'selected') {
                           seatStyle = "bg-green-500 border-green-500 text-white shadow-md animate-pop";
                        } else {
                           if (isPrime) {
                              seatStyle = "bg-white border border-amber-400 text-amber-500 hover:bg-amber-50";
                           } else {
                              seatStyle = "bg-white border border-emerald-500 text-emerald-600 hover:bg-green-50";
                           }
                        }

                        return (
                          <button
                            key={seat.id}
                            onClick={() => toggleSeat(seat.index)}
                            disabled={seat.status === 'occupied'}
                            className={`
                              w-7 h-7 sm:w-8 sm:h-8 rounded-[4px] text-[10px] sm:text-xs font-medium flex items-center justify-center transition-all duration-150 select-none
                              ${seatStyle}
                            `}
                          >
                            {seat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Screen Indicator */}
          <div className="mt-16 mb-8">
             <div className="w-2/3 mx-auto h-12 relative flex justify-center">
                <div className="absolute inset-x-0 top-0 h-4 border-t-2 border-blue-200 rounded-t-[50%] opacity-50 shadow-[0_-4px_10px_rgba(59,130,246,0.1)]"></div>
                <span className="text-[10px] text-gray-400 mt-6 tracking-widest uppercase">All eyes this way please!</span>
             </div>
          </div>

          <div className="flex justify-center flex-wrap gap-4 sm:gap-8 mt-8 border-t border-gray-100 pt-6">
             <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded border border-emerald-500 bg-white"></div>
                <span className="text-xs text-gray-600">Available</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded border border-green-500 bg-green-500"></div>
                <span className="text-xs text-gray-600">Selected</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-gray-200"></div>
                <span className="text-xs text-gray-600">Sold</span>
             </div>
          </div>
        </div>
      </main>

      {/* Sticky Footer */}
      {selectedSeats.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-40 border-t border-gray-200 animate-slide-up">
           <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                 <div>
                   <p className="text-sm font-bold text-gray-900 text-center sm:text-left">
                      Pay {formatMoney(totalPrice)}
                   </p>
                   <p className="text-xs text-gray-500 hidden sm:block">
                      {selectedSeats.size} ticket{selectedSeats.size > 1 ? 's' : ''} selected
                   </p>
                 </div>
                 
                 <button 
                  onClick={clearSelection}
                  className="text-xs text-red-500 underline hover:text-red-700"
                 >
                   Clear Selection
                 </button>
              </div>
              <Button 
                 onClick={handleBooking} 
                 isLoading={bookingLoading}
                 className="bg-brand-600 hover:bg-brand-700 text-white px-8 h-10 rounded-lg shadow-lg shadow-brand-500/30"
              >
                 Book Ticket
              </Button>
           </div>
        </div>
      )}
    </div>
  );
};