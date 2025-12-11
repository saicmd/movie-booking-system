export enum ShowType {
  MOVIE = 'Movie',
  BUS = 'Bus',
  DOCTOR = 'Doctor',
}

export type Category = 'Movies' | 'Events' | 'Plays' | 'Sports' | 'Activities';

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
}

export interface Show {
  id: string;
  name: string;
  type: ShowType; // Determines seat layout logic
  category: Category; // Determines browsing section
  startTime: string; // ISO string
  totalSeats: number;
  price: number;
  
  // BMS Specific Fields
  city: string;
  venue: string;
  description: string;
  image?: string; // Poster URL
  banner?: string; // Wide banner URL
  rating: number; // 0-10 scale
  votes?: string; // e.g. "12.5K"
  language: string;
  duration: string; // e.g. "2h 35m"
  tags: string[]; // e.g. ["Action", "Thriller", "2D"]
}

export interface Booking {
  id: string;
  showId: string;
  seatIndices: number[];
  status: BookingStatus;
  timestamp: number;
  userDetails?: {
    email: string;
    phone: string;
  };
  totalAmount?: number;
}

export interface User {
  id: string;
  name: string;
  role: 'ADMIN' | 'USER';
}

export interface ApiError {
  message: string;
}

export interface CreateShowDto {
  name: string;
  type: ShowType;
  category: Category;
  startTime: string;
  totalSeats: number;
  price: number;
  city: string;
  venue: string;
  description: string;
  image: string;
  language: string;
  duration: string;
}