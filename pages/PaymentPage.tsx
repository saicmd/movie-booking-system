import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockBackend';
import { Booking, Show, BookingStatus } from '../types';
import { Button } from '../components/ui/Button';
import { ChevronLeft, CreditCard, Wallet, Smartphone } from 'lucide-react';

const formatMoney = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

export const PaymentPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [show, setShow] = useState<Show | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Form state
  const [email, setEmail] = useState("user@example.com");
  const [phone, setPhone] = useState("+91 9876543210");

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

  if (loading || !booking || !show) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div></div>;

  const ticketPrice = show.price * booking.seatIndices.length; 
  const convenienceFee = 35.40;
  const totalAmount = ticketPrice + convenienceFee;

  const handlePayment = async () => {
    if (!email || !phone) {
      alert("Please enter contact details");
      return;
    }
    
    setIsProcessing(true);
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update backend
      await mockApi.updateBooking(booking.id, {
        userDetails: {
          email,
          phone
        },
        totalAmount: totalAmount,
        status: BookingStatus.CONFIRMED
      });

      navigate(`/confirmation/${bookingId}`);
    } catch (error) {
      console.error("Payment failed", error);
      alert("Payment failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-white border-b border-gray-200 py-4 px-6 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate(-1)}><ChevronLeft className="w-6 h-6" /></button>
          <h1 className="text-lg font-bold">Payment</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-4 sm:p-6 pb-24">
        {/* Order Summary */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">{show.name}</h2>
          <div className="text-sm text-gray-600 space-y-2">
            <p>{show.venue} | {show.city}</p>
            <p>{new Date(show.startTime).toLocaleDateString()} at {new Date(show.startTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
            <div className="flex justify-between border-t pt-2 mt-2">
              <span>Tickets ({booking.seatIndices.length})</span>
              <span className="font-bold">{formatMoney(ticketPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span>Convenience Fees</span>
              <span>{formatMoney(convenienceFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg text-gray-900 border-t pt-2 mt-2">
              <span>Total Payable</span>
              <span>{formatMoney(totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Contact Details */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="font-bold mb-4 text-gray-800">Contact Details</h3>
          <div className="space-y-4">
             <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-500 outline-none" placeholder="Email Address" />
             </div>
             <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Mobile Number</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-500 outline-none" placeholder="Mobile Number" />
             </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-lg shadow-sm p-6">
           <h3 className="font-bold mb-4 text-gray-800">Payment Options</h3>
           <div className="space-y-3">
              <button disabled={isProcessing} onClick={handlePayment} className="w-full flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors text-left disabled:opacity-50">
                 <CreditCard className="w-6 h-6 text-brand-600" />
                 <div>
                    <div className="font-medium">Credit / Debit Card</div>
                    <div className="text-xs text-gray-500">Visa, Mastercard, RuPay</div>
                 </div>
              </button>
              <button disabled={isProcessing} onClick={handlePayment} className="w-full flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors text-left disabled:opacity-50">
                 <Smartphone className="w-6 h-6 text-green-600" />
                 <div>
                    <div className="font-medium">UPI</div>
                    <div className="text-xs text-gray-500">Google Pay, PhonePe, Paytm</div>
                 </div>
              </button>
              <button disabled={isProcessing} onClick={handlePayment} className="w-full flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors text-left disabled:opacity-50">
                 <Wallet className="w-6 h-6 text-orange-600" />
                 <div>
                    <div className="font-medium">Wallets</div>
                    <div className="text-xs text-gray-500">Amazon Pay, Mobikwik</div>
                 </div>
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};