import React, { createContext, useContext, useState, ReactNode } from 'react';

interface StoreContextType {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  cities: string[];
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState<string>('Mumbai');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const cities = ['Mumbai', 'Delhi-NCR', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Chandigarh', 'Chennai', 'Pune'];

  return (
    <StoreContext.Provider value={{ 
      selectedCity, 
      setSelectedCity,
      searchQuery,
      setSearchQuery,
      cities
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
