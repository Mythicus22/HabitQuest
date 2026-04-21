import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { playClick, playHover } = useAudio();

  const handleLogout = () => {
    playClick();
    logout();
    navigate('/');
  };

  const navItem = (to, icon, text) => (
    <NavLink
      to={to}
      onClick={() => playClick()}
      onMouseEnter={() => playHover()}
      className={({ isActive }) =>
        `flex items-center space-x-4 p-4 mb-2 transition-colors ${
          isActive 
            ? 'bg-primary text-white font-bold' 
            : 'text-on-surface hover:bg-surface-container-high'
        }`
      }
    >
      <span className="material-symbols-outlined">{icon}</span>
      <span className="font-headline tracking-wider text-sm uppercase">{text}</span>
    </NavLink>
  );

  return (
    <div className="w-64 bg-surface-container-lowest h-screen border-r-2 border-outline-variant flex flex-col justify-between overflow-y-auto">
      <div>
        <div className="p-6">
          <h2 className="font-headline font-black text-primary text-2xl uppercase tracking-tighter">The Logbook</h2>
          <p className="font-pixel text-[8px] text-on-surface-variant mt-1">Player Manual v2.4</p>
        </div>
        <nav className="mt-4 px-4">
          {navItem('/dashboard', 'list_alt', 'Active Quests')}
          {navItem('/forge', 'swords', 'The Forge')}
          {navItem('/stats', 'trending_up', 'Hero Stats')}
          {navItem('/bazaar', 'storefront', 'The Bazaar')}
          {navItem('/leaderboard', 'emoji_events', 'Hall of Fame')}
          {navItem('/guild', 'groups', 'Guilds')}
          {navItem('/player-manual', 'menu_book', 'Player Manual')}
        </nav>
      </div>
      
      <div className="p-6 border-t-2 border-outline-variant bg-surface-container">
        <div className="flex items-center space-x-3 mb-4">
          {user?.avatarUrl ? (
             <img src={user.avatarUrl} alt="Avatar" className="w-10 h-10 border-2 border-outline pixel-border bg-surface object-cover" />
          ) : (
             <div className="w-10 h-10 bg-secondary-container border-2 border-outline pixel-border flex items-center justify-center">
               <span className="material-symbols-outlined text-secondary-fixed-variant">person</span>
             </div>
          )}
          <div className="overflow-hidden">
            <div className="font-headline font-bold text-sm text-on-surface truncate uppercase">{user?.username}</div>
            <div className="font-pixel text-[8px] text-primary mt-1">Lvl {user?.level || 1}</div>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="w-full text-left flex items-center space-x-2 text-on-surface-variant hover:text-error transition-colors text-xs font-headline uppercase font-bold"
        >
          <span className="material-symbols-outlined text-sm">logout</span>
          <span>Leave Realm</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
