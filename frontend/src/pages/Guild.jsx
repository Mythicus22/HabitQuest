import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';

const Guild = () => {
  const { token, user } = useAuth();
  const { playClick, playQuestComplete } = useAudio();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [guilds, setGuilds] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGuildData, setNewGuildData] = useState({ name: '', description: '', isPrivate: false, maxMembers: 50, imageUrl: '' });
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchGuilds();
  }, []);

  const fetchGuilds = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/guilds', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setGuilds(data);
    } catch (error) {
      console.error('Failed to fetch guilds', error);
    }
  };

  const handleCreateGuild = async (e) => {
    e.preventDefault();
    if (!newGuildData.name) return;
    try {
      const res = await fetch('http://localhost:3000/api/guilds', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newGuildData)
      });
      if (res.ok) {
        const createdGuild = await res.json();
        showToast("Guild Created Successfully!", "success");
        playQuestComplete();
        setShowCreateModal(false);
        navigate(`/guild/${createdGuild.id}`);
      }
    } catch (error) {
      showToast("Error creating guild.", "error");
    }
  };

  const handleJoinGuild = async (guildId, isPrivate) => {
    playClick();
    try {
      if (isPrivate) {
        const res = await fetch(`http://localhost:3000/api/guilds/${guildId}/request`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          showToast("Join request sent!", "success");
          fetchGuilds();
        } else {
          showToast("Request already sent or failed.", "error");
        }
      } else {
        const res = await fetch(`http://localhost:3000/api/guilds/${guildId}/join`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          showToast("Joined guild!", "success");
          navigate(`/guild/${guildId}`);
        } else {
          showToast("Failed to join guild.", "error");
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    showToast("Uploading Icon...", "info");
    try {
      const sigRes = await fetch('http://localhost:3000/api/auth/upload-signature');
      const { timestamp, signature, apiKey, cloudName } = await sigRes.json();
      const formData = new FormData();
      formData.append('file', file);
      formData.append('timestamp', timestamp);
      formData.append('signature', signature);
      formData.append('api_key', apiKey);
      formData.append('folder', 'habit-quest-avatars');
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: formData });
      const data = await res.json();
      if (data.secure_url) {
        setNewGuildData(prev => ({ ...prev, imageUrl: data.secure_url }));
        showToast("Icon Uploaded!", "success");
      }
    } catch (error) {
      showToast("Cloudinary upload failed", "error");
    }
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.5s_ease-out] relative h-full flex flex-col">
      <div className="flex justify-between items-end border-b-4 border-outline-variant pb-4">
        <div>
           <h2 className="font-headline font-black text-4xl uppercase tracking-tighter text-on-surface flex items-center gap-3">
             <span className="material-symbols-outlined text-4xl text-primary">fort</span>
             Guild Hall
           </h2>
           <p className="text-on-surface-variant font-body text-sm mt-2 max-w-lg">Find an adventurer's party to join, or found your own guild to lead others to glory.</p>
        </div>
        <button 
          onClick={() => { playClick(); setShowCreateModal(true); }}
          className="bg-primary text-white font-headline font-bold uppercase text-sm px-6 py-3 pixel-button-shadow flex items-center gap-2 hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all"
        >
          <span className="material-symbols-outlined">add</span> Create New Guild
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {guilds.map(guild => {
          const isMember = guild.members.some(m => m.userId === user?.id);
          const hasRequested = guild.requests.some(r => r.userId === user?.id && r.status === 'PENDING');
          
          return (
            <div key={guild.id} className="bg-surface-container-low border-4 border-outline-variant hover:border-primary transition-colors flex flex-col h-full group">
              <div className="h-32 bg-surface-container-highest relative border-b-2 border-outline-variant overflow-hidden flex items-center justify-center">
                 {guild.imageUrl ? (
                   <img src={guild.imageUrl} className="w-full h-full object-cover pixelated opacity-80 group-hover:scale-105 transition-transform" alt="guild logo" />
                 ) : (
                   <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9yZWN0Pgo8Y2lyY2xlIGN4PSIyIiBjeT0iMiIgcj0iMSIgZmlsbD0icmdiYSgwLDAsMCwwLjEpIj48L2NpcmNsZT4KPC9zdmc+')] opacity-50"></div>
                 )}
                 <div className="absolute top-2 right-2 bg-surface px-2 py-1 text-[8px] font-pixel border border-outline">
                    {guild.members.length} / {guild.maxMembers}
                 </div>
                 {guild.isPrivate && (
                   <div className="absolute top-2 left-2 text-surface border bg-black bg-opacity-50 px-1 border-outline flex items-center">
                      <span className="material-symbols-outlined text-[10px]">lock</span>
                   </div>
                 )}
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-headline font-black text-xl uppercase tracking-tighter mb-2">{guild.name}</h3>
                <p className="text-xs text-on-surface-variant flex-1 line-clamp-3 mb-6">{guild.description || "No description provided."}</p>
                
                {isMember ? (
                  <button 
                    onClick={() => { playClick(); navigate(`/guild/${guild.id}`); }}
                    className="w-full bg-surface-container-high border-2 border-outline-variant text-on-surface font-headline font-bold uppercase text-sm py-3 hover:bg-primary-container hover:text-on-primary-container transition-colors"
                  >
                    Enter
                  </button>
                ) : hasRequested ? (
                  <button disabled className="w-full bg-surface-container border-2 border-outline-variant text-on-surface-variant font-headline font-bold uppercase text-sm py-3 opacity-50 cursor-not-allowed">
                    Request Pending
                  </button>
                ) : guild.members.length >= guild.maxMembers ? (
                  <button disabled className="w-full bg-error-container border-2 border-error text-on-error-container font-headline font-bold uppercase text-sm py-3 opacity-80 cursor-not-allowed">
                    Guild Full
                  </button>
                ) : (
                  <button 
                    onClick={() => handleJoinGuild(guild.id, guild.isPrivate)}
                    className="w-full bg-primary text-white font-headline font-bold uppercase text-sm py-3 pixel-button-shadow hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all"
                  >
                    {guild.isPrivate ? "Request Join" : "Join Guild"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {guilds.length === 0 && (
          <div className="col-span-full py-12 text-center text-on-surface-variant border-4 border-dashed border-outline-variant">
            <span className="material-symbols-outlined text-4xl mb-4 opacity-50">search_off</span>
            <h3 className="font-headline font-bold uppercase">No Active Guilds</h3>
            <p className="text-sm font-body">Be the first to create one!</p>
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
           <div className="bg-surface border-4 border-primary max-w-md w-full p-6 animate-[fadeInUp_0.2s_ease-out]">
              <div className="flex justify-between items-start mb-6">
                 <h3 className="font-headline font-black text-2xl uppercase tracking-tighter text-primary">Found a Guild</h3>
                 <button onClick={() => setShowCreateModal(false)} className="material-symbols-outlined hover:text-error">close</button>
              </div>

              <form onSubmit={handleCreateGuild} className="space-y-4">
                 <div className="flex items-center gap-4 mb-4">
                   <div 
                     onClick={() => fileInputRef.current?.click()}
                     className="w-20 h-20 bg-surface-container-lowest border-2 border-dashed border-outline-variant hover:border-primary flex flex-col items-center justify-center cursor-pointer relative overflow-hidden group"
                   >
                     {newGuildData.imageUrl ? (
                       <img src={newGuildData.imageUrl} className="w-full h-full object-cover pixelated" alt="logo" />
                     ) : (
                       <>
                         <span className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors">add_photo_alternate</span>
                         <span className="text-[8px] font-pixel text-outline-variant mt-1 group-hover:text-primary transition-colors">Upload</span>
                       </>
                     )}
                   </div>
                   <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                   <div className="flex-1">
                     <label className="block text-[10px] font-pixel text-on-surface-variant mb-1">Guild Name</label>
                     <input 
                       type="text" 
                       required
                       value={newGuildData.name}
                       onChange={e => setNewGuildData({...newGuildData, name: e.target.value})}
                       className="w-full bg-surface-container-lowest border-2 border-outline p-2 font-headline focus:border-primary focus:outline-none" 
                     />
                   </div>
                 </div>

                 <div>
                   <label className="block text-[10px] font-pixel text-on-surface-variant mb-1">Description (Optional)</label>
                   <textarea 
                     rows="3"
                     value={newGuildData.description}
                     onChange={e => setNewGuildData({...newGuildData, description: e.target.value})}
                     className="w-full bg-surface-container-lowest border-2 border-outline p-2 font-body text-sm focus:border-primary focus:outline-none resize-none" 
                   ></textarea>
                 </div>

                 <div className="flex gap-4">
                   <div className="flex-1">
                     <label className="block text-[10px] font-pixel text-on-surface-variant mb-1">Max Members</label>
                     <input 
                       type="number" 
                       min="1" max="1000"
                       value={newGuildData.maxMembers}
                       onChange={e => setNewGuildData({...newGuildData, maxMembers: parseInt(e.target.value)})}
                       className="w-full bg-surface-container-lowest border-2 border-outline p-2 font-headline focus:border-primary focus:outline-none" 
                     />
                   </div>
                   <div className="flex-1 flex flex-col justify-end pb-2">
                     <label className="flex items-center gap-2 cursor-pointer">
                       <input 
                         type="checkbox" 
                         checked={newGuildData.isPrivate}
                         onChange={e => setNewGuildData({...newGuildData, isPrivate: e.target.checked})}
                         className="w-5 h-5 accent-primary cursor-pointer"
                       />
                       <span className="font-headline font-bold text-sm uppercase">Private Guild</span>
                     </label>
                   </div>
                 </div>

                 <button type="submit" className="w-full bg-primary text-white font-headline font-black uppercase text-lg p-3 pixel-button-shadow hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all mt-4">
                   Create Guild
                 </button>
              </form>
           </div>
        </div>
      )}

    </div>
  );
};

export default Guild;
