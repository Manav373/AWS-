import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Home } from 'lucide-react';

export const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-700 via-navy-600 to-teal-500 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-white mb-4">404</h1>
        <p className="text-2xl text-white mb-8">Page Not Found</p>
        <Button onClick={() => navigate('/')} size="lg">
          <Home size={20} className="mr-2 inline" />
          Go Home
        </Button>
      </div>
    </div>
  );
};
