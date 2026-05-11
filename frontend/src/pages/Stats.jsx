import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUrl, authHeaders } from '../lib/api';

const Stats = () => {
  const { user, token } = useAuth();
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const fetchTasks = async () => {
      const res = await fetch(apiUrl('/api/tasks'), { headers: authHeaders(token) });
      const data = await res.json();
      setTasks(data);
    };
    fetchTasks();
  }, [token]);

  const stats = [
    { name: 'Physical (Strength)', value: user?.strength || 0, color: 'bg-primary' },
    { name: 'Mental (Intelligence)', value: user?.intelligence || 0, color: 'bg-tertiary' },
    { name: 'Well-being (Vitality)', value: user?.vitality || 0, color: 'bg-error' },
    { name: 'Social (Charisma)', value: user?.charisma || 0, color: 'bg-secondary' },
    { name: 'Professional (Discipline)', value: user?.discipline || 0, color: 'bg-[#60a5fa]' },
    { name: 'Luck', value: user?.luck || 0, color: 'bg-surface-dim' }
  ];

  // Consistency Graph Logic
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const currentMonthName = new Date().toLocaleString('default', { month: 'long' });
  
  const getConsistencyGrid = () => {
    const grid = [];
    const dailies = tasks.filter(t => t.type === 'daily');
    
    // Create a map of date strings (YYYY-MM-DD) to completion count
    const completionsByDate = {};
    
    dailies.forEach(task => {
      if (task.completions) {
        task.completions.forEach(comp => {
          completionsByDate[comp.date] = (completionsByDate[comp.date] || 0) + 1;
        });
      }
    });

    const numDailies = dailies.length;

    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      
      let isPerfect = false;
      let hasSome = false;
      
      if (numDailies > 0) {
         const comps = completionsByDate[dateStr] || 0;
         if (comps >= numDailies) isPerfect = true;
         else if (comps > 0) hasSome = true;
      }

      grid.push(
        <div 
          key={i} 
          title={`${currentMonthName} ${i}`}
          className={`w-6 h-6 border-2 border-outline-variant flex items-center justify-center text-[8px] font-pixel
            ${isPerfect ? 'bg-primary border-primary text-white shadow-[2px_2px_0px_0px_#005234]' : 
              hasSome ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container-highest text-outline'}
          `}
        >
          {i}
        </div>
      );
    }
    return grid;
  };

  return (
    <div className="space-y-6 max-w-4xl animate-[fadeInUp_0.5s_ease-out]">
      <div className="mb-8">
        <h2 className="font-headline font-extrabold text-3xl uppercase tracking-tighter text-on-surface">Hero Stats</h2>
        <p className="text-sm text-on-surface-variant italic">Review your attributes and consistency over time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="bg-surface-container p-6 border-4 border-outline-variant shadow-xl shadow-surface-dim">
          <h3 className="font-headline font-black uppercase mb-6 flex items-center gap-2 border-b-2 border-outline-variant pb-2">
            <span className="material-symbols-outlined">analytics</span>
            Attribute Domains
          </h3>
          
          <div className="space-y-6">
            {stats.map(stat => (
              <div key={stat.name}>
                <div className="flex justify-between items-end mb-1">
                  <span className="font-headline font-bold text-xs uppercase">{stat.name}</span>
                  <span className="font-pixel text-[10px]">{stat.value} PTS</span>
                </div>
                <div className="h-4 bg-surface-container-highest border-2 border-outline-variant p-0.5">
                  <div className={`h-full ${stat.color} transition-all duration-1000 ease-out`} style={{ width: `${Math.min((stat.value / 500) * 100, 100)}%` }}></div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] font-pixel text-on-surface-variant mt-6 text-center">
            Earn 10 PTS in a domain for each quest completed.
          </p>
        </section>

        <section className="bg-surface-container p-6 border-4 border-outline-variant shadow-xl shadow-surface-dim flex flex-col">
          <h3 className="font-headline font-black uppercase mb-6 flex items-center gap-2 border-b-2 border-outline-variant pb-2">
            <span className="material-symbols-outlined">calendar_month</span>
            Consistency: {currentMonthName}
          </h3>
          
          <div className="flex-1 flex flex-col items-center justify-center">
             <div className="flex flex-wrap gap-2 justify-center max-w-[300px]">
               {getConsistencyGrid()}
             </div>
          </div>
          
          <div className="mt-6 flex justify-center gap-4 text-[10px] font-pixel text-on-surface-variant">
            <div className="flex items-center gap-1"><div className="w-3 h-3 border border-outline-variant bg-surface-container-highest"></div> Missed</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 border border-outline-variant bg-primary-container"></div> Partial</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 border border-primary bg-primary"></div> Perfect</div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Stats;
