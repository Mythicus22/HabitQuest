import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import DailyStartModal from '../components/DailyStartModal';
import { apiUrl, authHeaders } from '../lib/api';

const Dashboard = () => {
  const { user, token, refreshUser } = useAuth();
  const { playQuestComplete, playLoot, playClick, playDelete } = useAudio();
  const { showToast } = useToast();
  const navigate = useNavigate();
  
  const [tasks, setTasks] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [showCompleted, setShowCompleted] = useState(false);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState(null);
  const [showDailyStart, setShowDailyStart] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!isDataLoaded || !user?.id) return;
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const storageKey = `pixel-quest-daily-start:${user.id}:${todayKey}`;
    if (!localStorage.getItem(storageKey)) {
      setShowDailyStart(true);
    }
  }, [isDataLoaded, user?.id]);

  const fetchData = async () => {
    try {
      const [tasksRes, rewardsRes, invRes] = await Promise.all([
        fetch(apiUrl('/api/tasks'), { headers: authHeaders(token) }),
        fetch(apiUrl('/api/rewards'), { headers: authHeaders(token) }),
        fetch(apiUrl('/api/rewards/inventory'), { headers: authHeaders(token) })
      ]);
      setTasks(await tasksRes.json());
      setRewards(await rewardsRes.json());
      setInventory(await invRes.json());
      setIsDataLoaded(true);
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  };

  const completeTask = async (taskId) => {
    // Optimistic UI Update
    playQuestComplete();
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        if (t.type === 'daily') return { ...t, completedToday: true };
        if (t.type === 'todo') return { ...t, isCompleted: true };
      }
      return t;
    }));
    showToast("Quest Completed! Gained XP.", "success");

    try {
      const res = await fetch(apiUrl(`/api/tasks/${taskId}/complete`), {
        method: 'POST',
        headers: authHeaders(token)
      });
      if (res.ok) {
        fetchData();
        refreshUser();
      }
    } catch (error) {
      console.error('Failed to complete task', error);
      fetchData(); // Revert on failure
    }
  };

  const deleteTask = async (taskId) => {
    if(!window.confirm("Abandon this quest forever?")) return;
    playDelete();
    try {
      setTasks(prev => prev.filter(t => t.id !== taskId));
      await fetch(apiUrl(`/api/tasks/${taskId}`), {
        method: 'DELETE',
        headers: authHeaders(token)
      });
      showToast("Quest Abandoned.", "error");
      fetchData();
    } catch (error) {
      console.error('Failed to delete task', error);
    }
  };

  const purchaseReward = async (rewardId) => {
    try {
      const res = await fetch(apiUrl(`/api/rewards/${rewardId}/purchase`), {
        method: 'POST',
        headers: authHeaders(token)
      });
      if (res.ok) {
        playLoot();
        showToast("Loot Acquired!", "loot");
        fetchData();
        refreshUser();
      } else {
        showToast("Not enough gold!", "error");
      }
    } catch (error) {
      console.error('Failed to purchase reward', error);
    }
  };

  const useInventoryItem = async (itemId) => {
    playDelete();
    setSelectedInventoryItem(null);
    setInventory(prev => prev.filter(i => i.id !== itemId));
    showToast("Reward Consumed!", "info");
    try {
      await fetch(apiUrl(`/api/rewards/inventory/${itemId}`), {
        method: 'DELETE',
        headers: authHeaders(token)
      });
    } catch (error) {
      console.error('Failed to consume item', error);
      fetchData();
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    showToast("Uploading Avatar...", "info");
    try {
      const sigRes = await fetch(apiUrl('/api/auth/upload-signature'), {
        headers: authHeaders(token)
      });
      const { timestamp, signature, apiKey, cloudName } = await sigRes.json();

      const formData = new FormData();
      formData.append('file', file);
      formData.append('timestamp', timestamp);
      formData.append('signature', signature);
      formData.append('api_key', apiKey);
      formData.append('folder', 'habit-quest-avatars');

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.secure_url) {
        await fetch(apiUrl('/api/auth/avatar'), {
          method: 'PUT',
          headers: authHeaders(token, { 'Content-Type': 'application/json' }),
          body: JSON.stringify({ avatarUrl: data.secure_url })
        });
        showToast("Avatar Updated Successfully!", "success");
        refreshUser();
      }
    } catch (error) {
      showToast("Cloudinary upload failed", "error");
    }
  };

  const habits = tasks.filter(t => t.type === 'habit');
  const dailies = tasks.filter(t => t.type === 'daily' && (showCompleted || !t.completedToday));
  const todos = tasks.filter(t => t.type === 'todo' && (showCompleted || !t.isCompleted));
  const allDailies = tasks.filter(t => t.type === 'daily');
  const completedDailies = allDailies.filter(t => t.completedToday).length;
  const activeTodos = tasks.filter(t => t.type === 'todo' && !t.isCompleted).length;
  const dailyPercent = allDailies.length ? Math.round((completedDailies / allDailies.length) * 100) : 0;

  const handleDailyStartComplete = () => {
    setShowDailyStart(false);
    fetchData();
    refreshUser();
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.5s_ease-out] relative">
      {showDailyStart && (
        <DailyStartModal
          user={user}
          token={token}
          tasks={tasks}
          onCreated={handleDailyStartComplete}
        />
      )}

      <div className="flex justify-end mb-4">
        <button 
          onClick={() => { playClick(); setShowCompleted(!showCompleted); }}
          className="bg-surface-container-high border-2 border-outline-variant px-4 py-2 font-headline text-sm uppercase font-bold text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">{showCompleted ? 'visibility_off' : 'visibility'}</span>
          {showCompleted ? 'Hide Completed' : 'Show Completed'}
        </button>
      </div>

      <section className="bg-surface-container p-6 border-b-4 border-outline-variant flex flex-col lg:flex-row items-center gap-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]">
        <div className="relative cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleAvatarUpload} 
            accept="image/*" 
            className="hidden" 
          />
          <div className="w-32 h-32 bg-surface-container-lowest border-4 border-primary p-1 overflow-hidden relative">
            <img src={user?.avatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuCE0BiH9K3bYxGb0BnTNUpilTL7hyj9nigSTiAREB3qZYkN6bYRNeeu9OuWx4jzcl0hQoWFnBvGzCPhXp_OL9RyHAb3KchHDzJqUJC3NQHCjZCbD46xy4kV-POJCzHx6IUOLZvL1i7EQUs27RUKLLyVc8kv8ksJCEV1JZJHkUSaW1JIDfDWYF2239kvXD9VceJ4Shb_MurgNar0lGhB1ryEZUK7B-BToWnBsCug5t7ueMviBOi7qgHdn8bma-QzxRy1UiroqWpcPUxv"} alt="Character Sprite" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <span className="material-symbols-outlined text-white">upload</span>
            </div>
          </div>
          <div className="absolute -bottom-2 -right-2 bg-secondary text-white font-pixel text-[10px] px-2 py-1 shadow-[2px_2px_0px_0px_black] z-10">
            LV {user?.level}
          </div>
        </div>

        <div className="flex-1 w-full space-y-4">
          <div className="flex justify-between items-end">
            <span className="font-pixel text-[12px] text-secondary uppercase">Gold</span>
            <span className="font-pixel text-[10px] text-on-surface-variant">{user?.gold} / 5000</span>
          </div>
          <div className="h-6 bg-surface-container-highest border-2 border-outline-variant p-1">
            <div className="h-full bg-secondary flex" style={{ width: `${Math.min((user?.gold / 5000) * 100, 100)}%` }}>
              <div className="w-[90%] h-full bg-secondary-fixed-variant opacity-50"></div>
            </div>
          </div>

          <div className="flex justify-between items-end">
            <span className="font-pixel text-[12px] text-tertiary uppercase">Experience</span>
            <span className="font-pixel text-[10px] text-on-surface-variant">{user?.xp} / 2,000</span>
          </div>
          <div className="h-6 bg-surface-container-highest border-2 border-outline-variant p-1">
            <div className="h-full bg-tertiary" style={{ width: `${Math.min((user?.xp / 2000) * 100, 100)}%` }}></div>
          </div>
        </div>

        <div className="flex flex-row lg:flex-col gap-4">
          <div className="bg-surface-container-high p-4 border-2 border-outline-variant text-center min-w-[120px]">
            <p className="font-pixel text-[10px] text-secondary">GOLD</p>
            <p className="font-headline font-black text-2xl text-secondary">{user?.gold}</p>
          </div>
          <div className="bg-surface-container-high p-4 border-2 border-outline-variant text-center min-w-[120px]">
            <p className="font-pixel text-[10px] text-primary">STREAK</p>
            <p className="font-headline font-black text-2xl text-primary">{Math.max(0, ...tasks.filter(t => t.type === 'daily').map(t => t.streak || 0))}d</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="quest-metric-card">
          <span className="material-symbols-outlined text-primary filled">flag</span>
          <div>
            <p className="font-pixel text-[8px] uppercase text-on-surface-variant">Daily Progress</p>
            <p className="font-headline font-black text-2xl">{completedDailies}/{allDailies.length} complete</p>
          </div>
          <div className="absolute bottom-0 left-0 h-1 bg-primary transition-all duration-700" style={{ width: `${dailyPercent}%` }} />
        </div>
        <div className="quest-metric-card">
          <span className="material-symbols-outlined text-secondary filled">local_fire_department</span>
          <div>
            <p className="font-pixel text-[8px] uppercase text-on-surface-variant">Best Streak</p>
            <p className="font-headline font-black text-2xl">{Math.max(0, ...allDailies.map(t => t.streak || 0))} days</p>
          </div>
        </div>
        <div className="quest-metric-card">
          <span className="material-symbols-outlined text-tertiary filled">assignment</span>
          <div>
            <p className="font-pixel text-[8px] uppercase text-on-surface-variant">Open To-Dos</p>
            <p className="font-headline font-black text-2xl">{activeTodos} quests</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
        <div className="space-y-4">
          <header className="flex items-center justify-between px-2 h-8">
            <h2 className="font-headline font-extrabold text-xl uppercase tracking-tighter text-on-surface">Habits</h2>
          </header>
          <div className="space-y-3">
            {habits.map(task => (
              <div key={task.id} className="bg-surface-container-low p-4 flex items-center justify-between gap-4 border-b-4 border-outline-variant group hover:bg-surface-container-high transition-colors relative">
                <button onClick={() => deleteTask(task.id)} className="absolute -top-2 -right-2 bg-error text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"><span className="material-symbols-outlined text-[10px]">delete</span></button>
                <div className="flex-1">
                  <h4 className="font-headline font-bold text-sm">{task.title}</h4>
                  <p className="text-[10px] font-pixel text-on-surface-variant mt-1">Loot: XP</p>
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => completeTask(task.id)} className="bg-primary-container p-1 hover:bg-primary transition-colors text-on-primary-container hover:text-on-primary active:translate-y-1 border border-primary">
                    <span className="material-symbols-outlined text-sm">add</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <header className="flex items-center justify-between px-2 h-8">
            <h2 className="font-headline font-extrabold text-xl uppercase tracking-tighter text-on-surface">Dailies</h2>
          </header>
          <div className="space-y-3">
            {dailies.map(task => (
              <div key={task.id} className={`p-4 flex items-start gap-3 border-b-4 border-outline-variant relative group ${task.completedToday ? 'bg-surface-dim opacity-60' : 'bg-surface-container-low hover:bg-surface-container-high'}`}>
                <button onClick={() => deleteTask(task.id)} className="absolute -top-2 -right-2 bg-error text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"><span className="material-symbols-outlined text-[10px]">delete</span></button>
                <div onClick={() => !task.completedToday && completeTask(task.id)} className={`w-6 h-6 mt-0.5 border-2 flex items-center justify-center cursor-pointer active:scale-90 ${task.completedToday ? 'border-primary bg-primary-container' : 'border-outline bg-surface'}`}>
                  {task.completedToday && <span className="material-symbols-outlined text-sm text-on-primary-container" style={{fontVariationSettings: "'FILL' 1"}}>check</span>}
                </div>
                <div className="flex-1">
                  <h4 className={`font-headline font-bold text-sm ${task.completedToday ? 'line-through' : ''}`}>{task.title}</h4>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] font-pixel text-secondary">+{task.goldReward} GP</span>
                    <span className="text-[10px] font-pixel text-tertiary">Streak: {task.streak}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <header className="flex items-center justify-between px-2 h-8">
            <h2 className="font-headline font-extrabold text-xl uppercase tracking-tighter text-on-surface">To-Dos</h2>
          </header>
          <div className="space-y-3">
            <div className="bg-surface-container-lowest border-2 border-outline-variant p-2 cursor-text" onClick={() => { playClick(); navigate('/forge'); }}>
              <span className="font-headline text-sm italic text-outline">Forging new quest...</span>
            </div>
            {todos.map(task => (
              <div key={task.id} className={`bg-surface-container-low p-4 border-b-4 border-outline-variant relative overflow-hidden group ${task.isCompleted ? 'opacity-60' : 'hover:bg-surface-container-high'}`}>
                <button onClick={() => deleteTask(task.id)} className="absolute -top-2 -right-2 bg-error text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"><span className="material-symbols-outlined text-[10px]">delete</span></button>
                <div className={`absolute left-0 top-0 h-full w-1 ${task.goldReward > 50 ? 'bg-secondary' : 'bg-primary'}`}></div>
                <div className="flex items-start gap-3 pl-2">
                  <div onClick={() => !task.isCompleted && completeTask(task.id)} className={`w-6 h-6 mt-0.5 border-2 flex items-center justify-center cursor-pointer active:scale-90 ${task.isCompleted ? 'border-primary bg-primary-container' : 'border-outline bg-surface'}`}>
                    {task.isCompleted && <span className="material-symbols-outlined text-sm text-on-primary-container" style={{fontVariationSettings: "'FILL' 1"}}>check</span>}
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-headline font-bold text-sm ${task.isCompleted ? 'line-through' : ''}`}>{task.title}</h4>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-pixel text-secondary">+{task.goldReward} GP</span>
                      {task.attributeTag && <span className="text-[8px] font-pixel bg-surface-container-highest px-1 py-0.5 text-on-surface-variant uppercase">{task.attributeTag}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <header className="flex items-center justify-between px-2 h-8">
            <h2 className="font-headline font-extrabold text-xl uppercase tracking-tighter text-on-surface">Rewards</h2>
            <div className="flex items-center gap-1 font-pixel text-[10px] text-secondary">
              <span className="material-symbols-outlined text-xs">database</span>
              {user?.gold} GP
            </div>
          </header>
          <div className="grid grid-cols-2 gap-3">
            {rewards.map(reward => (
              <div key={reward.id} onClick={() => purchaseReward(reward.id)} className="bg-surface-container-lowest border-b-4 border-outline-variant hover:-translate-y-1 transition-transform group cursor-pointer text-center relative overflow-hidden flex flex-col bg-white">
                <div className="absolute inset-0 bg-secondary opacity-0 group-hover:opacity-10 transition-opacity"></div>
                <div className="aspect-square w-full flex items-center justify-center bg-surface-container-low border-b-2 border-outline-variant">
                   {reward.icon.includes('/') ? (
                     <img src={reward.icon} className="w-full h-full object-cover pixelated" alt="reward" />
                   ) : (
                     <span className="material-symbols-outlined text-4xl text-secondary group-hover:animate-bounce">{reward.icon}</span>
                   )}
                </div>
                <div className="p-2 flex flex-col flex-1 justify-center">
                  <h4 className="font-headline font-bold text-[10px] uppercase truncate px-1 text-on-surface">{reward.title}</h4>
                  <p className="font-pixel text-[8px] text-secondary-dim mt-1">{reward.cost} GP</p>
                </div>
              </div>
            ))}
            
            <div onClick={() => navigate('/bazaar')} className="bg-surface-container-lowest border-2 border-dashed border-outline-variant p-2 flex flex-col items-center justify-center gap-2 group cursor-pointer hover:border-secondary hover:bg-secondary-container transition-colors aspect-[3/4]">
              <span className="material-symbols-outlined text-3xl text-outline-variant group-hover:text-secondary-fixed-variant group-hover:scale-125 transition-transform">add_circle</span>
              <span className="font-headline font-bold text-[10px] uppercase text-outline-variant group-hover:text-secondary-fixed-variant">Add Loot</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface-container-highest border-t-4 border-outline-variant p-6 mt-8">
        <h2 className="font-headline font-extrabold text-xl uppercase tracking-tighter text-on-surface mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined">backpack</span>
          Inventory
        </h2>
        <div className="flex flex-wrap gap-4">
           {inventory.map(item => (
             <div key={item.id} onClick={() => { playClick(); setSelectedInventoryItem(item); }} className="w-20 h-20 bg-surface-container border-2 border-outline-variant hover:border-secondary cursor-pointer relative group flex items-center justify-center overflow-hidden">
               {item.icon.includes('/') ? (
                 <img src={item.icon} className="w-full h-full object-cover pixelated group-hover:scale-110 transition-transform" alt="item" />
               ) : (
                 <span className="material-symbols-outlined text-2xl text-on-surface-variant group-hover:scale-110 transition-transform">{item.icon}</span>
               )}
               <div className="absolute -top-1 -right-1 bg-secondary text-white font-pixel text-[8px] w-4 h-4 flex items-center justify-center rounded-full z-10 border border-black">1</div>
             </div>
           ))}
           {inventory.length === 0 && (
             <p className="text-xs font-pixel text-outline italic py-4">Your backpack is empty.</p>
           )}
        </div>
      </section>

      {selectedInventoryItem && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
           <div className="bg-surface border-4 border-secondary max-w-sm w-full p-6 animate-[fadeInUp_0.2s_ease-out]">
              <div className="flex justify-between items-start mb-4">
                 <h3 className="font-headline font-black text-2xl uppercase tracking-tighter">{selectedInventoryItem.title}</h3>
                 <button onClick={() => setSelectedInventoryItem(null)} className="material-symbols-outlined hover:text-error">close</button>
              </div>
              <div className="aspect-square bg-surface-container-lowest border-2 border-outline-variant mb-6 flex items-center justify-center overflow-hidden">
                 {selectedInventoryItem.icon.includes('/') ? (
                   <img src={selectedInventoryItem.icon} className="w-full h-full object-cover pixelated" alt="item" />
                 ) : (
                   <span className="material-symbols-outlined text-6xl text-secondary">{selectedInventoryItem.icon}</span>
                 )}
              </div>
              <p className="text-sm font-body text-on-surface-variant mb-6">
                {selectedInventoryItem.description || "A mysterious artifact acquired from the Bazaar."}
              </p>
              <button onClick={() => useInventoryItem(selectedInventoryItem.id)} className="w-full bg-secondary text-white font-headline font-black uppercase text-lg p-4 pixel-button-shadow-secondary hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all">
                Use Reward
              </button>
           </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
