import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Category } from '../types';

interface StoreContextType {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  cities: string[];
  activeCategory: Category | 'All';
  setActiveCategory: (category: Category | 'All') => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState<string>('Mumbai');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  
  const cities = ['Mumbai', 'Delhi-NCR', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Chandigarh', 'Chennai', 'Pune'];

  return (
    <StoreContext.Provider value={{ 
      selectedCity, 
      setSelectedCity,
      searchQuery,
      setSearchQuery,
      cities,
      activeCategory,
      setActiveCategory
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};