import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import BibleUpload from './pages/BibleUpload';
import BiblePassageFetcher from './pages/BiblePassageFetcher';
import Search from './pages/Search';
import PassageView from './pages/PassageView';
import TopicView from './pages/TopicView';
import UserTaxonomy from './pages/UserTaxonomy';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import NewTopic from './pages/NewTopic';
import TestLogin from './pages/TestLogin';
import DirectApiLogin from './pages/DirectApiLogin';
import PrivateRoute from './components/PrivateRoute';
import './App.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/test-login" element={<TestLogin />} />
          <Route path="/direct-login" element={<DirectApiLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/profile/:userId?" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/upload" element={<PrivateRoute><BibleUpload /></PrivateRoute>} />
<Route path="/bible" element={<PrivateRoute><BiblePassageFetcher /></PrivateRoute>} />
<Route path="/search" element={<PrivateRoute><Search /></PrivateRoute>} />
          <Route path="/passages/:passageId" element={<PrivateRoute><PassageView /></PrivateRoute>} />
           <Route path="/topic/:topicId" element={<PrivateRoute><TopicView /></PrivateRoute>} />
           <Route path="/topics/:topicId" element={<PrivateRoute><TopicView /></PrivateRoute>} />
          <Route path="/topics/new" element={<PrivateRoute><NewTopic /></PrivateRoute>} />
          <Route path="/taxonomy/:userId" element={<PrivateRoute><UserTaxonomy /></PrivateRoute>} />
          <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
