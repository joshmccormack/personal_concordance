import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      // Redirect authenticated users to dashboard
      navigate('/dashboard');
    } else {
      // Redirect unauthenticated users to login
      navigate('/login');
    }
  }, [user, navigate]);

  return null;
}

export default Home;