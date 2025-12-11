import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockApi } from '../services/mockBackend';
import { Show, ShowType, CreateShowDto, Booking } from '../types';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { Trash2, Calendar, Users, LayoutGrid } from 'lucide-react';

const formatMoney = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'events' | 'bookings'>('events');
  
  const [shows, setShows] = useState<Show[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState<CreateShowDto>({
    name: '',
    type: ShowType.MOVIE,
    category: 'Movies',
    startTime: '',
    totalSeats: 60,
    price: 250,
    city: 'Mumbai',
    venue: '',
    description: '',
    image: '',
    language: 'English',
    duration: '2h 00m'
  });

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/');
      return;
    }
    loadData();
  }, [user, navigate, activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      const showsData = await mockApi.getShows();
      setShows(showsData.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()));

      if (activeTab === 'bookings') {
        const bookingsData = await mockApi.getAllBookings();
        // Sort by newest first
        setBookings(bookingsData.sort((a, b) => b.timestamp - a.timestamp));
      }
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const deleteShow = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
       await mockApi.deleteShow(id);
       await loadData();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'totalSeats' || name === 'price' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.name || !formData.startTime || !formData.venue) {
      setError('Please fill in all required fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      await mockApi.createShow(formData);
      setFormData({
        name: '',
        type: ShowType.MOVIE,
        category: 'Movies',
        startTime: '',
        totalSeats: 60,
        price: 250,
        city: 'Mumbai',
        venue: '',
        description: '',
        image: '',
        language: 'English',
        duration: '2h 00m'
      });
      await loadData();
    } catch (err) {
      setError('Failed to create show. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && shows.length === 0) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div></div>;

  const getShowName = (showId: string) => {
    return shows.find(s => s.id === showId)?.name || 'Unknown Event';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600">Manage your ticketing platform</p>
        </div>
        
        {/* Tab Switcher */}
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('events')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'events' ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <LayoutGrid className="w-4 h-4" />
            Events
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'bookings' ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <Users className="w-4 h-4" />
            Bookings
          </button>
        </div>
      </div>

      {activeTab === 'events' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Show Form */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Create New Event</h2>
              
              {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2">
                  <span className="block w-2 h-2 bg-red-500 rounded-full"></span>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Layout Type</label>
                    <select 
                      name="type" 
                      value={formData.type} 
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                    >
                      <option value={ShowType.MOVIE}>Movie (Grid)</option>
                      <option value={ShowType.BUS}>Bus (Rows)</option>
                      <option value={ShowType.DOCTOR}>Doctor (Single)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                    >
                        <option value="Movies">Movies</option>
                        <option value="Events">Events</option>
                        <option value="Plays">Plays</option>
                        <option value="Sports">Sports</option>
                        <option value="Activities">Activities</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Avengers"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <select name="city" value={formData.city} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none">
                      <option value="Mumbai">Mumbai</option>
                      <option value="Delhi-NCR">Delhi-NCR</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Hyderabad">Hyderabad</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                    <input
                      type="text"
                      name="venue"
                      value={formData.venue}
                      onChange={handleInputChange}
                      placeholder="e.g. PVR Icon"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="datetime-local"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Seats/Slots</label>
                    <input
                      type="number"
                      name="totalSeats"
                      min="1"
                      value={formData.totalSeats}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                    <input
                      type="number"
                      name="price"
                      min="0"
                      value={formData.price}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Poster URL</label>
                  <input
                      type="text"
                      name="image"
                      value={formData.image}
                      onChange={handleInputChange}
                      placeholder="https://..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                  />
                </div>

                <div className="pt-2">
                  <Button type="submit" isLoading={isSubmitting} className="w-full">
                    Create Event
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* List of Shows */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
                    <tr>
                      <th className="px-6 py-4">Name</th>
                      <th className="px-6 py-4">City</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Price</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {shows.length === 0 ? (
                      <tr><td colSpan={5} className="p-6 text-center">No shows</td></tr>
                    ) : (
                      shows.map((show) => (
                        <tr key={show.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium text-gray-900">{show.name}</td>
                          <td className="px-6 py-4">{show.city}</td>
                          <td className="px-6 py-4">{new Date(show.startTime).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-right">₹{show.price}</td>
                          <td className="px-6 py-4 text-right">
                            <button onClick={() => deleteShow(show.id)} className="text-red-500 hover:text-red-700 p-2">
                                <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Bookings List View */
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
             <h2 className="text-lg font-bold text-gray-900">All Transactions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
                <tr>
                  <th className="px-6 py-4">Booking ID</th>
                  <th className="px-6 py-4">Customer Details</th>
                  <th className="px-6 py-4">Event</th>
                  <th className="px-6 py-4">Seats</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.length === 0 ? (
                  <tr><td colSpan={6} className="p-10 text-center text-gray-500">No bookings found yet.</td></tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">#{booking.id}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{booking.userDetails?.email || 'N/A'}</div>
                        <div className="text-xs text-gray-500">{booking.userDetails?.phone || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 font-medium text-brand-700">{getShowName(booking.showId)}</td>
                      <td className="px-6 py-4">
                        <span className="bg-gray-100 px-2 py-1 rounded text-xs font-medium">
                          {booking.seatIndices.length} Seats
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">
                        {booking.totalAmount ? formatMoney(booking.totalAmount) : '-'}
                      </td>
                      <td className="px-6 py-4 text-xs">
                        {new Date(booking.timestamp).toLocaleDateString()}
                        <br/>
                        {new Date(booking.timestamp).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};