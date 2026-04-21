import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { useToast } from '../context/ToastContext';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';

const GuildChat = () => {
  const { id } = useParams();
  const { token, user } = useAuth();
  const { playClick, playError, playHover } = useAudio();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [guild, setGuild] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [requests, setRequests] = useState([]);
  
  const messagesEndRef = useRef(null);

  const isLeader = guild?.members.find(m => m.userId === user?.id)?.role === 'leader';

  useEffect(() => {
    fetchGuildData();
    const newSocket = io('http://localhost:3000', {
      auth: { token }
    });
    setSocket(newSocket);
    newSocket.emit('joinGuild', id);
    newSocket.on('receiveMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
      playHover();
    });
    return () => newSocket.disconnect();
  }, [id, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchGuildData = async () => {
    try {
      const res = await fetch(`http://localhost:3000/api/guilds/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const currentGuild = await res.json();
      if (currentGuild && currentGuild.id) {
        setGuild(currentGuild);
        setMessages(currentGuild.messages || []);
        if (currentGuild.isPrivate && currentGuild.members.find(m => m.userId === user?.id)?.role === 'leader') {
          setRequests(currentGuild.requests.filter(r => r.status === 'PENDING') || []);
        }
      } else {
        navigate('/guild'); // Not found or not a member
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;
    playClick();
    socket.emit('sendMessage', { guildId: id, content: newMessage });
    setNewMessage('');
  };

  const handleLeaveGuild = async () => {
    if (!window.confirm("Leave this guild?")) return;
    playError();
    try {
      await fetch(`http://localhost:3000/api/guilds/${id}/leave`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      showToast("You have left the guild.", "error");
      navigate('/guild');
    } catch (error) {
      console.error(error);
    }
  };

  const handleRequest = async (reqId, action) => {
    playClick();
    try {
      const endpoint = action === 'accept' ? 'accept' : 'reject';
      const res = await fetch(`http://localhost:3000/api/guilds/requests/${reqId}/${endpoint}`, {
         method: 'POST',
         headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
         showToast(`Request ${action}ed!`, "success");
         fetchGuildData(); // Refresh to update member list and requests
      }
    } catch (e) {
      showToast("Error processing request.", "error");
    }
  };

  if (!guild) return <div className="text-center font-pixel p-12 animate-pulse">Loading Realm...</div>;

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] animate-[fadeIn_0.5s_ease-out]">
      
      {/* Central Chat Feed */}
      <div className="flex-1 flex flex-col bg-surface-container border-4 border-outline-variant shadow-xl">
        <div className="bg-surface-container-highest border-b-4 border-outline-variant p-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/guild')} className="material-symbols-outlined hover:text-primary transition-colors">arrow_back</button>
            <h2 className="font-headline font-black text-2xl uppercase tracking-tighter text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">fort</span> {guild.name}
            </h2>
          </div>
        </div>

        {/* Pending Requests Banner for Leaders */}
        {isLeader && requests.length > 0 && (
          <div className="bg-primary-container border-b-2 border-primary p-3 flex flex-col gap-2 max-h-40 overflow-y-auto">
            <h4 className="font-pixel text-[10px] text-on-primary-container uppercase border-b border-primary border-opacity-30 pb-1">Pending Applications ({requests.length})</h4>
            {requests.map(req => (
              <div key={req.id} className="flex justify-between items-center bg-surface p-2 border border-primary border-opacity-20 text-sm font-headline">
                <span className="font-bold">{req.user.username} (LV {req.user.level})</span>
                <div className="flex gap-2">
                   <button onClick={() => handleRequest(req.id, 'accept')} className="bg-primary text-white px-3 py-1 font-bold text-xs uppercase hover:bg-primary-fixed-variant">Accept</button>
                   <button onClick={() => handleRequest(req.id, 'reject')} className="bg-error text-white px-3 py-1 font-bold text-xs uppercase hover:bg-error-container hover:text-on-error-container">Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-surface-container-lowest custom-scrollbar relative">
           <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9yZWN0Pgo8Y2lyY2xlIGN4PSIyIiBjeT0iMiIgcj0iMSIgZmlsbD0icmdiYSgwLDAsMCwwLjA1KSI+PC9jaXJjbGU+Cjwvc3ZnPg==')] opacity-50 pointer-events-none"></div>
           {messages.map((msg, i) => {
              const isSystem = msg.userId === 'system';
              const isMe = msg.userId === user?.id;
              
              if (isSystem) {
                return (
                  <div key={i} className="flex justify-center my-2 relative z-10">
                     <span className="bg-secondary-container text-on-secondary-container px-3 py-1 font-pixel text-[8px] uppercase tracking-widest border border-secondary">
                       {msg.content}
                     </span>
                  </div>
                );
              }

              return (
                <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} relative z-10`}>
                  <div className={`max-w-[70%] border-2 p-3 ${isMe ? 'bg-primary-container border-primary text-on-primary-container' : 'bg-surface-container-high border-outline-variant text-on-surface'}`}>
                     <div className="flex items-center gap-2 mb-1">
                        {!isMe && msg.user?.avatarUrl && <img src={msg.user.avatarUrl} className="w-4 h-4 object-cover" alt="avatar"/>}
                        <span className="font-pixel text-[8px] opacity-70 uppercase">{msg.user?.username || 'Unknown'}</span>
                     </div>
                     <p className="font-body text-sm">{msg.content}</p>
                  </div>
                </div>
              );
           })}
           <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-surface-container-high border-t-4 border-outline-variant">
           <form onSubmit={handleSendMessage} className="flex gap-4">
             <input 
               type="text" 
               value={newMessage}
               onChange={(e) => setNewMessage(e.target.value)}
               placeholder="Send a message to your party..."
               className="flex-1 bg-surface-container-lowest border-2 border-outline p-3 font-body focus:border-primary focus:outline-none"
             />
             <button type="submit" className="bg-primary text-white font-headline font-black uppercase tracking-widest px-6 py-3 pixel-button-shadow hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all">
               Send
             </button>
           </form>
        </div>
      </div>

      {/* Right Sidebar - Members */}
      <div className="w-full lg:w-72 flex flex-col gap-6">
         <div className="bg-surface-container border-4 border-outline-variant p-6 h-full flex flex-col">
            <h3 className="font-headline font-black text-xl uppercase mb-4 border-b-2 border-outline-variant pb-2 flex items-center justify-between">
              Party Members
              <span className="font-pixel text-[10px] bg-primary text-white px-2 py-1">{guild.members.length} / {guild.maxMembers}</span>
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
               {guild.members.map(member => (
                 <div key={member.userId} className="flex items-center gap-3 bg-surface-container-lowest border-2 border-outline-variant p-2">
                    <img src={member.user?.avatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuCE0BiH9K3bYxGb0BnTNUpilTL7hyj9nigSTiAREB3qZYkN6bYRNeeu9OuWx4jzcl0hQoWFnBvGzCPhXp_OL9RyHAb3KchHDzJqUJC3NQHCjZCbD46xy4kV-POJCzHx6IUOLZvL1i7EQUs27RUKLLyVc8kv8ksJCEV1JZJHkUSaW1JIDfDWYF2239kvXD9VceJ4Shb_MurgNar0lGhB1ryEZUK7B-BToWnBsCug5t7ueMviBOi7qgHdn8bma-QzxRy1UiroqWpcPUxv"} className="w-8 h-8 object-cover border border-outline" alt="member"/>
                    <div>
                      <p className="font-headline font-bold text-sm uppercase">{member.user?.username}</p>
                      <p className="font-pixel text-[8px] text-secondary">LV {member.user?.level} {member.role === 'leader' ? '• LEADER' : ''}</p>
                    </div>
                 </div>
               ))}
            </div>
            <div className="mt-4 pt-4 border-t-2 border-outline-variant">
               <button onClick={handleLeaveGuild} className="w-full bg-surface-container border-2 border-error text-error font-headline font-bold uppercase text-xs py-2 hover:bg-error hover:text-white transition-colors">
                 Abandon Guild
               </button>
            </div>
         </div>
      </div>

    </div>
  );
};

export default GuildChat;
