import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { useNavigate } from 'react-router-dom';
import { apiUrl, authHeaders } from '../lib/api';

const Forge = () => {
  const { token, refreshUser } = useAuth();
  const { playClick, playQuestComplete } = useAudio();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [type, setType] = useState('daily');
  const [goldReward, setGoldReward] = useState(10);
  const [attributeTag, setAttributeTag] = useState('strength');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) return;

    playClick();
    await fetch(apiUrl('/api/tasks'), {
      method: 'POST',
      headers: {
        ...authHeaders(token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, type, goldReward: type === 'habit' ? 0 : goldReward, attributeTag })
    });
    
    playQuestComplete();
    refreshUser();
    navigate('/dashboard');
  };

  return (
    <div className="space-y-6 max-w-4xl animate-[fadeInUp_0.5s_ease-out]">
      <div className="mb-8">
        <h2 className="font-headline font-extrabold text-3xl uppercase tracking-tighter text-on-surface">The Forge</h2>
        <p className="text-sm text-on-surface-variant italic">Hammer your real-world goals into legendary quests.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-surface-container p-6 border-4 border-outline-variant space-y-8">
        
        <div className="space-y-2">
          <label className="font-headline font-bold uppercase text-sm text-on-surface">Quest Title</label>
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Run 5 miles" 
            className="w-full bg-surface-container-lowest border-4 border-outline p-4 font-headline focus:outline-none focus:border-primary text-lg"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="font-headline font-bold uppercase text-sm text-on-surface">Quest Type</label>
            <select 
              value={type} 
              onChange={(e) => { playClick(); setType(e.target.value); }}
              className="w-full bg-surface-container-lowest border-4 border-outline p-3 font-headline focus:outline-none focus:border-primary"
            >
              <option value="habit">Habit (No Gold, Just XP)</option>
              <option value="daily">Daily (Resets Daily)</option>
              <option value="todo">To-Do (One-time)</option>
            </select>
            <p className="text-[10px] font-pixel text-on-surface-variant mt-1">
              {type === 'habit' && "Good for general behaviors you want to track."}
              {type === 'daily' && "Must be completed every day to keep your streak."}
              {type === 'todo' && "A one-off task that disappears once completed."}
            </p>
          </div>

          <div className="space-y-2">
            <label className="font-headline font-bold uppercase text-sm text-on-surface">Gold Reward</label>
            <input 
              type="number" 
              disabled={type === 'habit'}
              value={type === 'habit' ? 0 : goldReward}
              onChange={(e) => setGoldReward(Number(e.target.value))}
              className={`w-full bg-surface-container-lowest border-4 border-outline p-3 font-headline focus:outline-none focus:border-primary ${type === 'habit' ? 'opacity-50' : ''}`}
              min="0"
            />
            <p className="text-[10px] font-pixel text-secondary mt-1">GP earned upon completion.</p>
          </div>

          <div className="space-y-2">
            <label className="font-headline font-bold uppercase text-sm text-on-surface">Domain</label>
            <select 
              value={attributeTag} 
              onChange={(e) => { playClick(); setAttributeTag(e.target.value); }}
              className="w-full bg-surface-container-lowest border-4 border-outline p-3 font-headline focus:outline-none focus:border-primary"
            >
              <option value="strength">Physical (Strength)</option>
              <option value="intelligence">Mental (Intelligence)</option>
              <option value="vitality">Well-being (Vitality)</option>
              <option value="charisma">Social (Charisma)</option>
              <option value="discipline">Professional (Discipline)</option>
            </select>
          </div>
        </div>

        <button type="submit" className="w-full bg-primary text-white font-headline font-black uppercase tracking-widest text-xl p-4 pixel-button-shadow hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all">
          Forge Quest
        </button>

      </form>
    </div>
  );
};

export default Forge;
