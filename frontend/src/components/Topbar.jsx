import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { useNavigate } from 'react-router-dom';

const Topbar = () => {
  const { user } = useAuth();
  const { isMuted, toggleMute } = useAudio();
  const navigate = useNavigate();

  return (
    <header className="bg-background border-b-4 border-outline-variant flex justify-between items-center w-full px-6 py-4 pixel-border z-10">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-black text-primary uppercase font-headline tracking-tight cursor-pointer" onClick={() => navigate('/dashboard')}>
          Pixel Quest
        </h1>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex space-x-4">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-primary" style={{fontVariationSettings: "'FILL' 1"}}>bolt</span>
            <span className="font-pixel text-[10px]">{user?.xp || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-primary" style={{fontVariationSettings: "'FILL' 1"}}>payments</span>
            <span className="font-pixel text-[10px]">{user?.gold || 0} GP</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleMute} 
            className="w-10 h-10 bg-surface-container border-2 border-outline-variant hover:bg-surface-container-high transition-colors text-on-surface flex items-center justify-center cursor-pointer"
            title={isMuted ? "Play Theme Music" : "Mute Theme Music"}
          >
            <span className="material-symbols-outlined">{isMuted ? 'volume_off' : 'volume_up'}</span>
          </button>
          <div className="w-10 h-10 bg-surface-container border-2 border-outline cursor-pointer" onClick={() => navigate('/stats')}>
            <img
              src={user?.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCE0BiH9K3bYxGb0BnTNUpilTL7hyj9nigSTiAREB3qZYkN6bYRNeeu9OuWx4jzcl0hQoWFnBvGzCPhXp_OL9RyHAb3KchHDzJqUJC3NQHCjZCbD46xy4kV-POJCzHx6IUOLZvL1i7EQUs27RUKLLyVc8kv8ksJCEV1JZJHkUSaW1JIDfDWYF2239kvXD9VceJ4Shb_MurgNar0lGhB1ryEZUK7B-BToWnBsCug5t7ueMviBOi7qgHdn8bma-QzxRy1UiroqWpcPUxv'}
              alt="Character Avatar"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
