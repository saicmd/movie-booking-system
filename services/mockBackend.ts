import { Show, Booking, CreateShowDto, BookingStatus, ShowType } from '../types';

const SHOWS_KEY = 'modex_shows_v2'; 
const BOOKINGS_KEY = 'modex_bookings_v2';
const LATENCY_MS = 600;

// Initialize mock data if empty
const initializeData = () => {
  if (!localStorage.getItem(SHOWS_KEY)) {
    const initialShows: Show[] = [
      {
        id: '1',
        name: 'Jawan',
        type: ShowType.MOVIE,
        category: 'Movies',
        startTime: new Date(Date.now() + 86400000).toISOString(),
        totalSeats: 120,
        price: 250,
        city: 'Mumbai',
        venue: 'PVR Icon: Phoenix Palladium',
        description: 'A high-octane action thriller which outlines the emotional journey of a man who is set to rectify the wrongs in the society.',
        image: 'https://upload.wikimedia.org/wikipedia/en/3/39/Jawan_film_poster.jpg',
        banner: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=2070&auto=format&fit=crop',
        rating: 8.9,
        votes: '450.2K',
        language: 'Hindi',
        duration: '2h 45m',
        tags: ['Action', 'Thriller', '2D', 'IMAX']
      },
      {
        id: '2',
        name: 'Oppenheimer',
        type: ShowType.MOVIE,
        category: 'Movies',
        startTime: new Date(Date.now() + 172800000).toISOString(),
        totalSeats: 80,
        price: 350,
        city: 'Mumbai',
        venue: 'IMAX: Wadala',
        description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
        image: 'https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg',
        banner: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=2070&auto=format&fit=crop',
        rating: 9.2,
        votes: '320K',
        language: 'English',
        duration: '3h 00m',
        tags: ['Biography', 'Drama', 'History']
      },
      {
        id: '3',
        name: 'Sunburn Arena ft. DJ Snake',
        type: ShowType.BUS, 
        category: 'Events',
        startTime: new Date(Date.now() + 360000000).toISOString(),
        totalSeats: 500,
        price: 1500,
        city: 'Bengaluru',
        venue: 'Manpho Convention Centre',
        description: 'Get ready for the biggest musical event of the year featuring DJ Snake live in concert.',
        image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2070&auto=format&fit=crop',
        banner: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=2070&auto=format&fit=crop',
        rating: 4.5,
        votes: '12K',
        language: 'English',
        duration: '5h 00m',
        tags: ['Concert', 'Music', 'Live']
      },
      {
        id: '4',
        name: 'Bangalore to Goa Sleeper',
        type: ShowType.BUS,
        category: 'Activities',
        startTime: new Date(Date.now() + 172800000).toISOString(),
        totalSeats: 30,
        price: 1200,
        city: 'Bengaluru',
        venue: 'Majestic Bus Stand',
        description: 'Comfortable sleeper bus service for your travel needs.',
        image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2069&auto=format&fit=crop',
        rating: 4.1,
        votes: '500',
        language: 'N/A',
        duration: '8h 30m',
        tags: ['Travel', 'AC', 'Sleeper']
      },
      {
        id: '5',
        name: 'Dr. Strange Consultation',
        type: ShowType.DOCTOR,
        category: 'Activities',
        startTime: new Date(Date.now() + 3600000).toISOString(),
        totalSeats: 1,
        price: 500,
        city: 'New York',
        venue: 'Sanctum Sanctorum',
        description: 'Expert consultation for mystical arts and health.',
        image: 'https://images.unsplash.com/photo-1605684954998-685c79269444?q=80&w=2070&auto=format&fit=crop',
        rating: 5.0,
        votes: '1',
        language: 'English',
        duration: '1h 00m',
        tags: ['Health', 'Consultation']
      }
    ];
    localStorage.setItem(SHOWS_KEY, JSON.stringify(initialShows));
  }
  if (!localStorage.getItem(BOOKINGS_KEY)) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify([]));
  }
};

initializeData();

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  getShows: async (): Promise<Show[]> => {
    await delay(LATENCY_MS);
    const data = localStorage.getItem(SHOWS_KEY);
    return data ? JSON.parse(data) : [];
  },

  getShowById: async (id: string): Promise<Show | null> => {
    await delay(LATENCY_MS);
    const data = localStorage.getItem(SHOWS_KEY);
    const shows: Show[] = data ? JSON.parse(data) : [];
    return shows.find(s => s.id === id) || null;
  },

  deleteShow: async (id: string): Promise<void> => {
    await delay(LATENCY_MS);
    const data = localStorage.getItem(SHOWS_KEY);
    let shows: Show[] = data ? JSON.parse(data) : [];
    shows = shows.filter(s => s.id !== id);
    localStorage.setItem(SHOWS_KEY, JSON.stringify(shows));
  },

  createShow: async (showDto: CreateShowDto): Promise<Show> => {
    await delay(LATENCY_MS);
    const data = localStorage.getItem(SHOWS_KEY);
    const shows: Show[] = data ? JSON.parse(data) : [];
    
    const newShow: Show = {
      id: Math.random().toString(36).substr(2, 9),
      ...showDto,
      rating: 0,
      votes: '0',
      tags: ['New'],
      banner: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop'
    };
    
    shows.push(newShow);
    localStorage.setItem(SHOWS_KEY, JSON.stringify(shows));
    return newShow;
  },

  // Retrieve only confirmed bookings for a specific show (for seat map)
  getBookingsForShow: async (showId: string): Promise<Booking[]> => {
    await delay(LATENCY_MS);
    const data = localStorage.getItem(BOOKINGS_KEY);
    const bookings: Booking[] = data ? JSON.parse(data) : [];
    return bookings.filter(b => b.showId === showId && b.status === BookingStatus.CONFIRMED);
  },

  // Retrieve ALL bookings for Admin Dashboard
  getAllBookings: async (): Promise<Booking[]> => {
    await delay(LATENCY_MS);
    const data = localStorage.getItem(BOOKINGS_KEY);
    return data ? JSON.parse(data) : [];
  },

  getBookingById: async (bookingId: string): Promise<Booking | null> => {
    await delay(LATENCY_MS);
    const data = localStorage.getItem(BOOKINGS_KEY);
    const bookings: Booking[] = data ? JSON.parse(data) : [];
    return bookings.find(b => b.id === bookingId) || null;
  },

  createBooking: async (showId: string, seatIndices: number[]): Promise<Booking> => {
    await delay(LATENCY_MS + Math.random() * 500); 

    const data = localStorage.getItem(BOOKINGS_KEY);
    const allBookings: Booking[] = data ? JSON.parse(data) : [];
    
    const existingBookingsForShow = allBookings.filter(
      b => b.showId === showId && b.status === BookingStatus.CONFIRMED
    );
    
    const occupiedSeats = new Set<number>();
    existingBookingsForShow.forEach(b => b.seatIndices.forEach(s => occupiedSeats.add(s)));

    const hasConflict = seatIndices.some(seat => occupiedSeats.has(seat));

    if (hasConflict) {
      throw new Error("One or more selected seats have already been booked by another user.");
    }

    // Initially Create as CONFIRMED for reservation demo simplicity, 
    // but in a real app might be PENDING. 
    // The payment page will just update the user details.
    const newBooking: Booking = {
      id: Math.random().toString(36).substr(2, 9),
      showId,
      seatIndices,
      status: BookingStatus.CONFIRMED,
      timestamp: Date.now(),
    };

    allBookings.push(newBooking);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(allBookings));
    
    return newBooking;
  },

  updateBooking: async (bookingId: string, updates: Partial<Booking>): Promise<Booking> => {
    await delay(LATENCY_MS);
    const data = localStorage.getItem(BOOKINGS_KEY);
    let allBookings: Booking[] = data ? JSON.parse(data) : [];
    
    const index = allBookings.findIndex(b => b.id === bookingId);
    if (index === -1) throw new Error("Booking not found");

    allBookings[index] = { ...allBookings[index], ...updates };
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(allBookings));
    
    return allBookings[index];
  }
};