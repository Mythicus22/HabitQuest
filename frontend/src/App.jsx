import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AudioProvider } from './context/AudioContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Stats from './pages/Stats';
import Leaderboard from './pages/Leaderboard';
import Forge from './pages/Forge';
import Bazaar from './pages/Bazaar';
import Guild from './pages/Guild';
import GuildChat from './pages/GuildChat';
import PlayerManual from './pages/PlayerManual';

const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-background"><div className="text-xl font-pixel animate-pulse">Loading...</div></div>;
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <AudioProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="stats" element={<Stats />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="forge" element={<Forge />} />
              <Route path="bazaar" element={<Bazaar />} />
              <Route path="guild" element={<Guild />} />
              <Route path="guild/:id" element={<GuildChat />} />
              <Route path="player-manual" element={<PlayerManual />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
      </ToastProvider>
    </AudioProvider>
  );
}

export default App;
