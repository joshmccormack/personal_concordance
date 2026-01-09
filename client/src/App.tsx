import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import BibleUpload from './pages/BibleUpload';
import Search from './pages/Search';
import PassageView from './pages/PassageView';
import TopicView from './pages/TopicView';
import UserTaxonomy from './pages/UserTaxonomy';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import PrivateRoute from './components/PrivateRoute';
import './App.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/profile/:userId?" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/upload" element={<PrivateRoute><BibleUpload /></PrivateRoute>} />
          <Route path="/search" element={<PrivateRoute><Search /></PrivateRoute>} />
          <Route path="/passage/:passageId" element={<PrivateRoute><PassageView /></PrivateRoute>} />
          <Route path="/topic/:topicId" element={<PrivateRoute><TopicView /></PrivateRoute>} />
          <Route path="/taxonomy/:userId" element={<PrivateRoute><UserTaxonomy /></PrivateRoute>} />
          <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
