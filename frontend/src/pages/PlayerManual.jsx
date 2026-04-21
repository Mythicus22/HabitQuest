import React from 'react';
import { useNavigate } from 'react-router-dom';

const PlayerManual = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl animate-[fadeInUp_0.5s_ease-out] pb-24">
      <div className="mb-12 border-b-8 border-primary pb-4">
        <h1 className="text-5xl font-black uppercase font-headline tracking-tighter text-on-surface">The Adventurer's Manual</h1>
        <p className="text-sm text-on-surface-variant mt-4 max-w-2xl">
          Welcome to the digital frontier. Your real-world actions are the fuel for your digital glory. This manual dictates the laws of the realm and how you shall rise to legend status.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Chapter I: Forging Quests */}
        <div className="bg-surface-container-lowest border-4 border-outline p-6 hover:border-primary transition-colors">
          <div className="bg-primary text-white font-headline font-bold text-xs uppercase inline-block px-2 py-1 mb-4">Chapter I</div>
          <h2 className="text-2xl font-black uppercase font-headline mb-4">Forging Quests</h2>
          <p className="text-sm text-on-surface-variant mb-6">
            Turn your daily rituals into epic encounters. Every task you perform — from drinking water to finishing a project — is a Quest waiting to be forged.
          </p>
          <div className="space-y-4">
            <div className="flex gap-4">
              <span className="material-symbols-outlined text-primary">toll</span>
              <div>
                <h3 className="font-headline font-bold text-sm">Allocating Rewards</h3>
                <p className="text-[10px] text-on-surface-variant font-pixel mt-1">Assign Gold based on real-world impact. High-value habits yield legendary loot potential.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="material-symbols-outlined text-tertiary">analytics</span>
              <div>
                <h3 className="font-headline font-bold text-sm">Domains (Attributes)</h3>
                <p className="text-[10px] text-on-surface-variant font-pixel mt-1">Quests build real-world stats. E.g., 'Physical' builds Strength, 'Mental' builds Intelligence.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chapter II: Path of Progress */}
        <div className="bg-secondary-container border-4 border-secondary p-6 hover:shadow-xl transition-shadow">
          <div className="bg-secondary-fixed-variant text-white font-headline font-bold text-xs uppercase inline-block px-2 py-1 mb-4">Chapter II</div>
          <h2 className="text-2xl font-black uppercase font-headline mb-4 text-on-secondary-container">Path of Progress</h2>
          <div className="bg-surface-container-lowest border-2 border-secondary p-4 mb-4">
            <div className="flex justify-between font-pixel text-[8px] uppercase mb-1">
              <span>XP Gain</span>
              <span>1,240 / 2,000</span>
            </div>
            <div className="h-4 bg-surface-container border-2 border-outline-variant p-0.5"><div className="h-full bg-secondary w-[62%]"></div></div>
          </div>
          <p className="text-xs text-on-secondary-container mb-6 font-headline font-semibold">
            Streaks act as multipliers. Complete a Daily Quest multiple days in a row to keep your streak alive. Miss a day, and the streak breaks!
          </p>
          <div className="flex justify-between text-center gap-2">
            <div className="bg-surface-container-lowest p-2 flex-1 border-2 border-secondary">
              <p className="font-black text-xl text-primary">7</p>
              <p className="text-[8px] font-pixel uppercase text-on-surface-variant">Streak</p>
            </div>
            <div className="bg-surface-container-lowest p-2 flex-1 border-2 border-secondary">
               <p className="font-black text-xl text-tertiary">12</p>
               <p className="text-[8px] font-pixel uppercase text-on-surface-variant">Level</p>
            </div>
          </div>
        </div>

        {/* Chapter III: The Bazaar */}
        <div className="bg-surface-container-low border-4 border-outline p-6 hover:border-secondary transition-colors">
          <div className="bg-secondary text-white font-headline font-bold text-xs uppercase inline-block px-2 py-1 mb-4">Chapter III</div>
          <h2 className="text-2xl font-black uppercase font-headline mb-4">The Bazaar & Loot</h2>
          <p className="text-sm text-on-surface-variant mb-6">
            Gold is hard-earned. Spend it wisely at the Bazaar on real-life rewards you define. Want that premium coffee? It'll cost 50 Gold. That weekend getaway? 5,000 Gold.
          </p>
          <div className="flex gap-4 items-center">
            <div className="w-16 h-16 border-2 border-outline flex flex-col items-center justify-center bg-surface">
              <span className="material-symbols-outlined text-secondary">local_cafe</span>
              <span className="text-[6px] font-pixel mt-1 uppercase">Caffeine</span>
            </div>
            <div className="w-16 h-16 border-2 border-outline flex flex-col items-center justify-center bg-surface">
              <span className="material-symbols-outlined text-secondary">videogame_asset</span>
              <span className="text-[6px] font-pixel mt-1 uppercase">Gaming</span>
            </div>
            <div className="w-16 h-16 border-4 border-secondary border-dashed flex flex-col items-center justify-center bg-surface-container-lowest text-secondary">
              <span className="material-symbols-outlined">add</span>
            </div>
          </div>
        </div>

        {/* Chapter IV: The Guild Hall */}
        <div className="bg-surface-container-high border-4 border-outline p-6 hover:border-tertiary transition-colors">
           <div className="bg-tertiary text-white font-headline font-bold text-xs uppercase inline-block px-2 py-1 mb-4">Chapter IV</div>
           <h2 className="text-2xl font-black uppercase font-headline mb-4">The Guild Hall</h2>
           <p className="text-sm text-on-surface-variant mb-6">
             Never quest alone. Form a Guild with companions to keep each other accountable. Real-time chat and system notifications celebrate your daily victories.
           </p>
           <div className="space-y-2">
             <div className="bg-surface-container-lowest border-2 border-outline-variant p-2 flex justify-between items-center text-[10px] font-pixel">
               <span className="text-primary">1. Iron_Will_99</span>
               <span>14,200 XP</span>
             </div>
             <div className="bg-surface-container-lowest border-2 border-outline-variant p-2 flex justify-between items-center text-[10px] font-pixel opacity-70">
               <span>2. Pace_Maker</span>
               <span>12,800 XP</span>
             </div>
           </div>
        </div>
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-4xl font-black uppercase font-headline mb-8">Ready to begin your journey?</h2>
        <div className="flex justify-center gap-4">
          <button onClick={() => navigate('/forge')} className="bg-primary text-white font-headline font-black uppercase tracking-widest text-lg px-8 py-4 pixel-button-shadow hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all">
            Forge Your First Quest
          </button>
          <button onClick={() => navigate('/bazaar')} className="bg-surface-container-lowest border-4 border-primary text-primary font-headline font-black uppercase tracking-widest text-lg px-8 py-4 hover:bg-surface-container transition-colors">
            Browse Bazaar
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlayerManual;
