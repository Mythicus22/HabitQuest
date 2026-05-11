import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { apiUrl, authHeaders } from '../lib/api';

const REWARD_ICONS = [
  '/rewards/icon_potion_1776799226275.png',
  '/rewards/icon_shield.png',
  '/rewards/icon_spellbook.png',
  '/rewards/icon_ring.png',
  '/rewards/icon_amulet.png'
];

const Bazaar = () => {
  const { token, refreshUser, user } = useAuth();
  const { playClick } = useAudio();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [cost, setCost] = useState(100);
  const [icon, setIcon] = useState(REWARD_ICONS[0]);

  const handleAddReward = async (e) => {
    e.preventDefault();
    if (!title || cost <= 0) return;
    
    playClick();
    await fetch(apiUrl('/api/rewards'), {
      method: 'POST',
      headers: {
        ...authHeaders(token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, cost, icon })
    });
    refreshUser();
    setTitle('');
    showToast("Loot forged successfully!", "success");
    navigate('/dashboard');
  };

  return (
    <div className="space-y-12 max-w-4xl animate-[fadeInUp_0.5s_ease-out] pb-24 mx-auto">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="font-headline font-extrabold text-4xl uppercase tracking-tighter text-on-surface">The Bazaar</h2>
          <p className="text-sm text-on-surface-variant italic mt-2">Add custom rewards to motivate your journey.</p>
        </div>
        <div className="bg-secondary-container border-2 border-secondary p-4 flex items-center gap-4">
          <span className="material-symbols-outlined text-secondary-fixed-variant text-3xl">database</span>
          <div>
            <p className="font-pixel text-[8px] text-on-secondary-container uppercase">Current Gold</p>
            <p className="font-headline font-black text-2xl text-secondary-fixed-variant">{user?.gold} GP</p>
          </div>
        </div>
      </div>

      <div className="bg-surface-container p-8 border-4 border-secondary shadow-xl">
        <h3 className="font-headline font-bold uppercase mb-6 flex items-center gap-2 text-xl text-on-surface">
          <span className="material-symbols-outlined text-secondary">storefront</span>
          Forge New Loot
        </h3>
        
        <form onSubmit={handleAddReward} className="space-y-6">
          <div>
            <label className="block text-[10px] font-pixel text-on-surface-variant mb-2">Loot Name</label>
            <input 
              type="text" 
              value={title}
              required
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Watch an episode of anime" 
              className="w-full bg-surface-container-lowest border-4 border-outline p-4 font-headline focus:outline-none focus:border-secondary text-lg"
            />
          </div>

          <div>
             <label className="block text-[10px] font-pixel text-on-surface-variant mb-2 mt-4">Cost (GP)</label>
             <input 
               type="number" 
               required
               min="1"
               value={cost}
               onChange={(e) => setCost(Number(e.target.value))}
               className="w-full bg-surface-container-lowest border-4 border-outline p-4 font-headline focus:outline-none focus:border-secondary text-lg"
             />
          </div>

          <div>
             <label className="block text-[10px] font-pixel text-on-surface-variant mb-4 mt-4">Select Icon</label>
             <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
               {REWARD_ICONS.map((ico, idx) => (
                 <div 
                   key={idx}
                   onClick={() => { playClick(); setIcon(ico); }}
                   className={`aspect-square border-4 flex items-center justify-center cursor-pointer transition-transform hover:scale-105 p-0 overflow-hidden ${icon === ico ? 'border-secondary bg-secondary-container' : 'border-outline-variant bg-surface-container-lowest hover:border-secondary'}`}
                 >
                   <img src={ico} alt="icon" className="w-full h-full object-cover pixelated" />
                 </div>
               ))}
             </div>
          </div>

          <button type="submit" className="w-full bg-secondary text-white font-headline font-black uppercase tracking-widest text-xl p-4 pixel-button-shadow-secondary hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all mt-8">
            Forge Loot
          </button>
        </form>
      </div>

    </div>
  );
};

export default Bazaar;
