import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { BookingPage } from './pages/BookingPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { PaymentPage } from './pages/PaymentPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

function App() {
  return (
    <HashRouter>
      <StoreProvider>
        <AuthProvider>
          <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<UserDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/event/:id" element={<EventDetailsPage />} />
                <Route path="/booking/:id" element={<BookingPage />} />
                <Route path="/payment/:bookingId" element={<PaymentPage />} />
                <Route path="/confirmation/:bookingId" element={<ConfirmationPage />} />
                
                {/* Routes for sub-links to ensure functionality */}
                <Route path="/list-your-show" element={<PlaceholderPage />} />
                <Route path="/corporates" element={<PlaceholderPage />} />
                <Route path="/offers" element={<PlaceholderPage />} />
                <Route path="/gift-cards" element={<PlaceholderPage />} />
                
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <footer className="bg-slate-900 text-gray-400 py-12 mt-20">
              <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                 <div>
                    <h4 className="text-white font-bold mb-4">BookMyShow</h4>
                    <p className="text-sm cursor-pointer hover:text-white">About Us</p>
                    <p className="text-sm cursor-pointer hover:text-white">Contact Us</p>
                    <p className="text-sm cursor-pointer hover:text-white">FAQs</p>
                 </div>
                 <div>
                    <h4 className="text-white font-bold mb-4">Help</h4>
                    <p className="text-sm cursor-pointer hover:text-white">24/7 Customer Care</p>
                    <p className="text-sm cursor-pointer hover:text-white">Resend Booking Confirmation</p>
                    <p className="text-sm cursor-pointer hover:text-white">Subscribe to Newsletter</p>
                 </div>
              </div>
              <div className="max-w-7xl mx-auto px-4 text-center text-sm border-t border-gray-800 pt-8">
                &copy; {new Date().getFullYear()} Modex Ticket Booking System (Mock Clone). All rights reserved.
              </div>
            </footer>
          </div>
        </AuthProvider>
      </StoreProvider>
    </HashRouter>
  );
}

export default App;