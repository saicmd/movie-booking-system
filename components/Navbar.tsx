import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Search, ChevronDown } from 'lucide-react';
import { Category } from '../types';

export const Navbar: React.FC = () => {
  const { user, loginAsAdmin, loginAsUser } = useAuth();
  const { selectedCity, setSelectedCity, cities, searchQuery, setSearchQuery, setActiveCategory } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const handleCategoryClick = (cat: Category) => {
    setActiveCategory(cat);
    navigate('/');
  };

  const navLinks: { label: string; action: () => void }[] = [
    { label: 'Movies', action: () => handleCategoryClick('Movies') },
    { label: 'Events', action: () => handleCategoryClick('Events') },
    { label: 'Plays', action: () => handleCategoryClick('Plays') },
    { label: 'Sports', action: () => handleCategoryClick('Sports') },
    { label: 'Activities', action: () => handleCategoryClick('Activities') },
  ];

  const secondaryLinks = [
    { label: 'ListYourShow', to: '/list-your-show' },
    { label: 'Corporates', to: '/corporates' },
    { label: 'Offers', to: '/offers' },
    { label: 'Gift Cards', to: '/gift-cards' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center gap-6">
          {/* Logo */}
          <Link to="/" onClick={() => setActiveCategory('All')} className="flex-shrink-0 flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-500 rounded flex items-center justify-center text-white font-bold text-lg italic">
              BM
            </div>
            <span className="text-xl font-bold tracking-tight">
              BookMyShow
            </span>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl mx-4 hidden md:block">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-500" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-1.5 border-none rounded-md leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 sm:text-sm"
                placeholder="Search for Movies, Events, Plays, Sports and Activities"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-6 ml-auto">
            {/* City Selector */}
            <div className="relative group cursor-pointer flex items-center gap-1 text-sm text-gray-300 hover:text-white transition-colors">
              <span>{selectedCity}</span>
              <ChevronDown className="w-4 h-4" />
              
              <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-md shadow-xl py-1 hidden group-hover:block border border-gray-100 text-gray-800 animate-pop origin-top-right">
                {cities.map(city => (
                  <div 
                    key={city} 
                    className={`px-4 py-2 hover:bg-gray-50 cursor-pointer ${selectedCity === city ? 'font-bold text-brand-600' : ''}`}
                    onClick={() => setSelectedCity(city)}
                  >
                    {city}
                  </div>
                ))}
              </div>
            </div>

            {/* Admin Links */}
            <div className="hidden md:flex gap-4 items-center">
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="text-sm font-medium hover:text-brand-400">Dashboard</Link>
              )}
            </div>

            {/* Auth Toggle (Mock) */}
            <div className="flex bg-slate-700 p-1 rounded">
              <button
                onClick={loginAsUser}
                className={`px-2 py-1 text-xs rounded transition-all ${user?.role === 'USER' ? 'bg-brand-600 text-white' : 'text-gray-400'}`}
              >
                User
              </button>
              <button
                onClick={loginAsAdmin}
                className={`px-2 py-1 text-xs rounded transition-all ${user?.role === 'ADMIN' ? 'bg-brand-600 text-white' : 'text-gray-400'}`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Sub-nav for Categories */}
      <div className="bg-slate-900 text-gray-400 text-sm hidden md:block border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-10 items-center">
            <div className="flex gap-6">
              {navLinks.map((link) => (
                <button 
                  key={link.label} 
                  onClick={link.action} 
                  className="hover:text-white transition-colors"
                >
                  {link.label}
                </button>
              ))}
              <Link to="/" className="hover:text-white transition-colors">Stream</Link>
            </div>
            <div className="flex gap-6">
              {secondaryLinks.map(link => (
                <Link key={link.label} to={link.to} className="hover:text-white cursor-pointer transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};