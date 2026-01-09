import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Welcome to Personal Concordance</h1>
      
      {user ? (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Your Dashboard</h2>
          <p className="mb-4">You're logged in! Start exploring your personal concordance.</p>
          <div className="flex space-x-4">
            <Link to="/dashboard" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Go to Dashboard</Link>
            <Link to="/search" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Search Bible</Link>
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Get Started</h2>
          <p className="mb-4">Create your personal Bible concordance and organize your favorite passages by topics.</p>
          <div className="flex space-x-4">
            <Link to="/login" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Login</Link>
            <Link to="/register" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Register</Link>
          </div>
        </div>
      )}
      
      <div className="mt-8 grid md:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-2">Search & Discover</h3>
          <p className="text-sm">Search Bible texts and find passages relevant to your study.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-2">Organize Topics</h3>
          <p className="text-sm">Create and manage topics to categorize your favorite passages.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-2">Share & Collaborate</h3>
          <p className="text-sm">Share your insights and learn from others' concordances.</p>
        </div>
      </div>
    </div>
  );
}

export default Home;