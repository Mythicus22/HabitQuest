import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUrl, authHeaders } from '../lib/api';

const Leaderboard = () => {
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(apiUrl('/api/users/leaderboard'), {
          headers: authHeaders(token)
        });
        const data = await res.json();
        // The backend /api/users/leaderboard returns users ordered by xp desc
        setUsers(data);
      } catch (error) {
        console.error('Failed to fetch leaderboard', error);
      }
    };
    fetchUsers();
  }, [token]);

  if (users.length === 0) return <div className="p-8 text-center animate-pulse">Summoning Heroes...</div>;

  const top3 = users.slice(0, 3);
  const rest = users.slice(3);
  
  // Reorder top 3 for podium display (2nd, 1st, 3rd)
  const podium = [];
  if (top3[1]) podium.push({ ...top3[1], rank: 2, pos: 'left' });
  if (top3[0]) podium.push({ ...top3[0], rank: 1, pos: 'center' });
  if (top3[2]) podium.push({ ...top3[2], rank: 3, pos: 'right' });

  return (
    <div className="space-y-12 animate-[fadeIn_0.5s_ease-out] pb-24">
      <header className="border-b-4 border-outline-variant pb-6 mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-5xl font-black uppercase font-headline tracking-tighter text-on-surface">The Global Hall of Heroes</h1>
          <p className="text-on-surface-variant italic mt-2">Behold the legendary adventurers of the Pixel Realm.</p>
        </div>
        
        <div className="flex bg-surface-container-low border-2 border-outline-variant font-headline text-[10px] font-bold uppercase tracking-widest text-on-surface-variant cursor-pointer">
          <div className="bg-primary text-white px-6 py-3">Global</div>
          <div className="px-6 py-3 hover:bg-surface-container">Iron Guard</div>
          <div className="px-6 py-3 hover:bg-surface-container">Shadow Syndicate</div>
        </div>
      </header>

      {/* Podium */}
      <div className="flex flex-col md:flex-row justify-center items-end gap-6 md:gap-4 mb-16 pt-12">
        {podium.map(u => {
          const isFirst = u.rank === 1;
          const bgColors = isFirst ? 'bg-[#50E3C2]' : 'bg-surface-container-highest';
          const borderColor = isFirst ? 'border-primary' : 'border-outline-variant';
          const height = isFirst ? 'h-80 md:w-72' : 'h-64 md:w-64';
          const goldColor = isFirst ? 'text-[#0A5D44]' : 'text-secondary-fixed-variant';
          
          return (
             <div key={u.id} className={`relative border-4 flex flex-col items-center justify-between p-6 ${bgColors} ${borderColor} ${height} shadow-xl transform ${isFirst ? 'z-10 -translate-y-4 shadow-primary/20' : 'z-0'}`}>
               
               {/* Rank Badge */}
               <div className={`absolute -top-4 ${isFirst ? '' : u.pos === 'left' ? '-left-4' : '-right-4'} bg-surface-container-highest border-2 border-outline-variant px-3 py-1 font-pixel text-[10px] uppercase font-bold text-on-surface`}>
                 Rank {u.rank}
               </div>

               {isFirst && (
                 <div className="absolute -top-10 bg-secondary px-4 py-2 font-headline font-black uppercase text-sm border-2 border-secondary-fixed-variant shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] z-20 text-secondary-fixed-variant">
                   The Champion
                 </div>
               )}

               <div className={`w-24 h-24 border-4 bg-surface ${isFirst ? 'border-white p-1' : 'border-secondary p-1'}`}>
                  <img src={u.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
               </div>
               
               <div className="text-center mt-4">
                 <h3 className={`font-headline font-black text-lg uppercase ${isFirst ? 'text-[#0A5D44]' : 'text-on-surface'}`}>{u.username}</h3>
                 <p className={`font-pixel text-[8px] uppercase font-bold mt-1 ${isFirst ? 'text-[#0A5D44] opacity-80' : 'text-secondary'}`}>Lvl {u.level} Adventurer</p>
               </div>

               <div className={`mt-auto w-full ${isFirst ? 'bg-[#0A5D44] text-white' : 'bg-surface'} p-3 flex justify-between items-center font-headline font-black border-2 ${isFirst ? 'border-transparent' : 'border-outline-variant'}`}>
                 <span className="material-symbols-outlined text-sm">workspace_premium</span>
                 <span>{u.xp.toLocaleString()} XP</span>
               </div>
             </div>
          );
        })}
      </div>

      {/* List */}
      <div className="bg-surface-container-lowest border-4 border-outline-variant">
        <div className="grid grid-cols-[60px_1fr_1fr_100px_120px] gap-4 p-4 font-headline font-bold text-[10px] uppercase tracking-widest text-on-surface-variant border-b-4 border-outline-variant bg-surface-container-high">
          <div className="text-center">Rank</div>
          <div>Hero</div>
          <div className="hidden sm:block">Clan</div>
          <div className="text-center">Level</div>
          <div className="text-right">Experience</div>
        </div>
        
        <div className="divide-y-2 divide-outline-variant">
          {rest.map((u, idx) => {
            const rank = idx + 4;
            const isMe = u.id === currentUser?.id;
            
            return (
              <div key={u.id} className={`grid grid-cols-[60px_1fr_1fr_100px_120px] gap-4 p-4 items-center font-headline hover:bg-surface-container transition-colors ${isMe ? 'bg-primary-container/30 border-l-4 border-primary' : ''}`}>
                <div className="text-center font-black text-lg text-outline">{rank.toString().padStart(2, '0')}</div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 border-2 border-outline-variant relative">
                    {isMe && <div className="absolute -top-2 -right-2 bg-primary text-white text-[6px] font-pixel px-1 z-10">YOU</div>}
                    <img src={u.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                  </div>
                  <span className={`font-bold text-sm uppercase ${isMe ? 'text-primary' : 'text-on-surface'}`}>{u.username}</span>
                </div>
                
                <div className="hidden sm:block font-pixel text-[8px] text-on-surface-variant uppercase opacity-70">
                  {/* Mock Guild info since users/leaderboard doesn't include it currently */}
                  Independent
                </div>
                
                <div className="text-center">
                  <span className="bg-tertiary text-white font-pixel text-[8px] px-2 py-1">LVL {u.level}</span>
                </div>
                
                <div className="text-right font-black text-secondary-fixed-variant">
                  {u.xp.toLocaleString()} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
