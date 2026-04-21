import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col font-body text-on-surface">
      <main className="flex-1 w-full max-w-7xl mx-auto px-8">
        
        {/* Hero Section */}
        <section className="flex flex-col lg:flex-row items-center mt-12 gap-12 lg:gap-24 mb-24">
          <div className="flex-1 space-y-6 animate-[slideInLeft_0.8s_ease-out]">
            <div className="inline-block bg-secondary-container px-3 py-1 font-pixel text-[8px] uppercase font-bold text-on-secondary-container animate-bounce">
              New Quest Available
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-primary uppercase font-headline tracking-tighter leading-none">
              Turn Your Life <br/>Into A Quest
            </h1>
            <p className="text-lg text-on-surface-variant max-w-md">
              Stop tracking, start playing. Forge powerful habits, earn rare loot, and level up your real-world stats in the ultimate life-tracking RPG.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <button 
                onClick={() => navigate('/login')}
                className="bg-primary text-white font-headline font-black uppercase text-sm px-8 py-4 pixel-button-shadow hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all"
              >
                Start Your Quest
              </button>
              <button 
                onClick={() => navigate('/player-manual')}
                className="bg-surface-container-high text-on-surface font-headline font-bold uppercase text-sm px-8 py-4 border-2 border-outline-variant hover:bg-surface-container transition-colors"
              >
                View Player Guide
              </button>
            </div>
          </div>
          <div className="flex-1 relative animate-[slideInRight_0.8s_ease-out]">
            <div className="absolute inset-0 bg-primary translate-x-4 translate-y-4"></div>
            <img src="/hero_landscape.png" alt="Retro Fantasy Hero" className="relative z-10 w-full h-auto border-4 border-primary object-cover hover:scale-[1.02] transition-transform duration-500" />
          </div>
        </section>

        {/* Social Proof */}
        <section className="border-y-2 border-outline-variant py-8 flex flex-col md:flex-row justify-center items-center gap-6 text-on-surface-variant">
          <div className="flex items-center gap-2 font-headline font-bold text-sm uppercase tracking-widest">
            <span className="material-symbols-outlined">group</span>
            Join 10,000+ Adventurers
          </div>
          <div className="flex gap-1 text-secondary">
             <span className="material-symbols-outlined text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
             <span className="material-symbols-outlined text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
             <span className="material-symbols-outlined text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
             <span className="material-symbols-outlined text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
             <span className="material-symbols-outlined text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
          </div>
          <div className="font-pixel text-[8px] uppercase tracking-widest">
            Top Rated Habit RPG
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 space-y-16 text-center">
          <div className="space-y-4 animate-[fadeIn_1s_ease-in-out]">
            <h2 className="text-4xl font-black uppercase font-headline tracking-tighter">Choose Your Path</h2>
            <p className="text-sm text-on-surface-variant italic">Master the mechanics of a better life.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-surface-container-lowest border-4 border-outline-variant p-8 hover:-translate-y-2 transition-transform hover:border-primary group">
              <div className="w-12 h-12 bg-primary-container flex items-center justify-center border-2 border-primary mb-6 group-hover:animate-pulse">
                <span className="material-symbols-outlined text-primary-fixed-variant">swords</span>
              </div>
              <h3 className="font-headline font-bold text-xl uppercase mb-3">Forge Habits</h3>
              <p className="text-sm text-on-surface-variant">Transform chores into combat. Every completed task strikes a blow against the laziness dragon. Level up your Strength, Wisdom, and Vitality stats.</p>
            </div>
            <div className="bg-surface-container-lowest border-4 border-outline-variant p-8 hover:-translate-y-2 transition-transform hover:border-secondary group">
              <div className="w-12 h-12 bg-secondary-container flex items-center justify-center border-2 border-secondary mb-6 group-hover:animate-pulse">
                <span className="material-symbols-outlined text-secondary-fixed-variant">inventory_2</span>
              </div>
              <h3 className="font-headline font-bold text-xl uppercase mb-3">Earn Loot</h3>
              <p className="text-sm text-on-surface-variant">Gain gold for consistency. Unlock rare pixelated gear, pets, and background scrolls. Customize your hero's appearance with legendary artifacts.</p>
            </div>
            <div className="bg-surface-container-lowest border-4 border-outline-variant p-8 hover:-translate-y-2 transition-transform hover:border-tertiary group">
              <div className="w-12 h-12 bg-tertiary-container flex items-center justify-center border-2 border-tertiary mb-6 group-hover:animate-pulse">
                <span className="material-symbols-outlined text-tertiary-fixed-variant">leaderboard</span>
              </div>
              <h3 className="font-headline font-bold text-xl uppercase mb-3">Climb Leaderboards</h3>
              <p className="text-sm text-on-surface-variant">Form parties with friends or join global guilds. Compete for the top spot on the seasonal hero boards. Prove you're the ultimate adventurer.</p>
            </div>
          </div>
        </section>

        {/* Loop Section */}
        <section className="py-24 max-w-5xl mx-auto space-y-8 animate-[fadeIn_1s_ease-in-out]">
          <h2 className="text-4xl font-black uppercase font-headline tracking-tighter text-center mb-12">The Adventurer's Loop</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-surface-container-lowest border-4 border-outline-variant p-8 flex gap-6 hover:bg-surface-container-high transition-colors">
              <span className="font-headline font-black text-6xl text-primary-container opacity-50">01</span>
              <div>
                <h3 className="font-headline font-bold text-xl uppercase mb-2">Define Your Quests</h3>
                <p className="text-sm text-on-surface-variant">Input your daily rituals as "Dailies" and one-off goals as "Quests". Assign difficulty ratings to determine XP rewards.</p>
              </div>
            </div>
            <div className="bg-surface-container-lowest border-4 border-outline-variant p-8 flex gap-6 hover:bg-surface-container-high transition-colors">
              <span className="font-headline font-black text-6xl text-secondary-container opacity-50">02</span>
              <div>
                <h3 className="font-headline font-bold text-xl uppercase mb-2">Execute & Loot</h3>
                <p className="text-sm text-on-surface-variant">Check off tasks to gain Gold and Experience. Don't miss a day or you'll take "damage" and lose your streak bonus.</p>
              </div>
            </div>
          </div>
          
          <div className="bg-primary p-12 flex gap-8 items-center border-4 border-outline-variant text-white relative overflow-hidden group">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9yZWN0Pgo8cGF0aCBkPSJNMCAwTDggOFpNOCAwaC04WiIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=')] opacity-20 pointer-events-none group-hover:animate-pulse"></div>
            <span className="font-headline font-black text-8xl opacity-20 relative z-10">03</span>
            <div className="flex-1 relative z-10">
              <h3 className="font-headline font-bold text-3xl uppercase mb-4">Ascend to Legend</h3>
              <p className="text-sm opacity-90 max-w-lg">Watch as your character evolves. Your real-life productivity reflects in your hero's power. Buy legendary gear in the shop to show off your discipline.</p>
            </div>
            <div className="hidden md:block relative z-10 bg-surface-container-lowest text-on-surface p-4 border-4 border-outline-variant min-w-[200px]">
               <div className="flex justify-between items-center mb-2">
                 <span className="font-pixel text-[10px] uppercase font-bold">STR</span>
                 <div className="w-32 h-4 border-2 border-outline-variant p-0.5"><div className="bg-primary h-full w-[80%]"></div></div>
               </div>
               <div className="flex justify-between items-center mb-2">
                 <span className="font-pixel text-[10px] uppercase font-bold">WIS</span>
                 <div className="w-32 h-4 border-2 border-outline-variant p-0.5"><div className="bg-tertiary h-full w-[60%]"></div></div>
               </div>
               <div className="flex justify-between items-center">
                 <span className="font-pixel text-[10px] uppercase font-bold">LUK</span>
                 <div className="w-32 h-4 border-2 border-outline-variant p-0.5"><div className="bg-secondary h-full w-[90%]"></div></div>
               </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-24 text-center relative animate-[fadeInUp_1s_ease-in-out]">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9yZWN0Pgo8Y2lyY2xlIGN4PSI0IiBjeT0iNCIgcj0iMSIgZmlsbD0iIzY5ZjZiOCI+PC9jaXJjbGU+Cjwvc3ZnPg==')] opacity-30 -z-10"></div>
          
          <h2 className="text-5xl lg:text-7xl font-black uppercase font-headline tracking-tighter mb-4">
            Ready to Level <br/><span className="text-primary">Up Your Life?</span>
          </h2>
          <p className="text-on-surface-variant max-w-xl mx-auto mb-10">
            The journey of a thousand levels begins with a single habit. Start your adventure today for free.
          </p>
          <button 
            onClick={() => navigate('/login')}
            className="bg-primary text-white font-headline font-black uppercase text-xl px-12 py-6 pixel-button-shadow hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all hover:bg-primary-fixed-variant"
          >
            Claim Your Starter Gear
          </button>
          <p className="font-pixel text-[8px] text-outline mt-6 uppercase tracking-widest">
            No credit card required. Only discipline.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-high py-8 border-t-2 border-outline-variant mt-12">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h4 className="font-headline font-black text-primary uppercase text-lg">Pixel Quest</h4>
            <p className="font-pixel text-[8px] text-on-surface-variant mt-1">© 2024 Pixel Quest. All loot belongs to the player.</p>
          </div>
          <div className="flex gap-6 font-headline text-sm text-on-surface-variant underline decoration-outline-variant hover:decoration-primary underline-offset-4">
            <span onClick={() => navigate('/player-manual')} className="hover:text-primary transition-colors cursor-pointer">The Scroll (Blog)</span>
            <span onClick={() => navigate('/player-manual')} className="hover:text-primary transition-colors cursor-pointer">Player Guide</span>
            <span onClick={() => alert('Terms: Dont skip dailies.')} className="hover:text-primary transition-colors cursor-pointer">Terms of Service</span>
            <span onClick={() => alert('Discord coming soon!')} className="hover:text-primary transition-colors cursor-pointer">Discord</span>
          </div>
          <div className="flex gap-2">
            <button className="w-8 h-8 border-2 border-outline-variant flex items-center justify-center hover:bg-surface-container hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-sm">share</span>
            </button>
            <button className="w-8 h-8 border-2 border-outline-variant flex items-center justify-center hover:bg-surface-container hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-sm">mail</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
