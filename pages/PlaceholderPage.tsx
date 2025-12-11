import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const PlaceholderPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const title = location.pathname.replace('/', '').replace('-', ' ').toUpperCase();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-6 text-4xl">
         🚧
      </div>
      <h1 className="text-3xl font-bold text-gray-800 mb-2">{title}</h1>
      <p className="text-gray-500 max-w-md mb-8">
        This feature is under development. We are working hard to bring you the best experience!
      </p>
      <Button onClick={() => navigate('/')}>Back to Home</Button>
    </div>
  );
};