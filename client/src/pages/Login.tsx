import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const [email, setEmail] = useState('josh@interactiveqa.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('1. handleSubmit called');
    console.log('2. Form values:', { email, password });
    
    try {
      console.log('3. Calling login()');
      const result = await login(email, password);
      console.log('4. login() result:', result);
      
      console.log('5. Getting localStorage:', {
        token: localStorage.getItem('token'),
        user: localStorage.getItem('user')
      });
      
      console.log('6. Getting state:', {
        isAuthenticated: !!localStorage.getItem('token'),
        token: localStorage.getItem('token') ? localStorage.getItem('token')!.substring(0, 20) + '...' : null
      });
      
      // Redirect to dashboard after successful login
      navigate('/dashboard');
    } catch (err) {
      console.error('ERROR in handleSubmit:', err);
      setError('Login failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleDirectApiCall = async () => {
    console.log('DIRECT API CALL');
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailOrUsername: email,
          password: password
        })
      });
      console.log('RESPONSE STATUS:', response.status);
      const data = await response.json();
      console.log('RESPONSE DATA:', data);
    } catch (err) {
      console.error('FETCH ERROR:', err);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6">Login</h1>
      
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium mb-2">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="password" className="block text-sm font-medium mb-2">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 mb-2"
        >
          Login
        </button>

        <button
          type="button"
          onClick={handleDirectApiCall}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-lg"
        >
          Direct API Call (Debug)
        </button>

        <div className="mt-4 text-center">
          <Link to="/forgot-password" className="text-blue-600 hover:underline">
            Forgot password?
          </Link>
        </div>

        <div className="mt-4 text-center">
          Don't have an account? <Link to="/register" className="text-blue-600 hover:underline">Register</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;