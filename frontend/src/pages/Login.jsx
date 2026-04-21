import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('devansh');
  const [password, setPassword] = useState('12345678');
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, signup } = useAuth();
  const { playClick, playError, playQuestComplete } = useAudio();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    playClick();
    setError('');
    setLoading(true);
    
    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await signup(username, password, avatar);
      }
      playQuestComplete();
      navigate('/dashboard');
    } catch (err) {
      playError();
      setError(isLogin ? 'Invalid username or password.' : 'Failed to create hero. Username might be taken.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    playClick();
    setIsLogin(!isLogin);
    setError('');
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col items-center justify-center font-body relative overflow-hidden">
      {/* Corner Scanning Markers */}
      <div className="absolute top-8 left-8 text-primary opacity-20 material-symbols-outlined text-6xl">center_focus_strong</div>
      <div className="absolute bottom-8 right-8 text-primary opacity-20 material-symbols-outlined text-6xl transform rotate-180">center_focus_strong</div>

      {/* Main Container */}
      <div className="relative w-full max-w-[400px] mt-12 animate-[fadeInUp_0.5s_ease-out]">
        
        {/* Logo overlapping the box */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-10 w-16 h-16 bg-[#1a1c19] border-4 border-[#0e0e0b] flex items-center justify-center pixel-border animate-bounce">
          <div className="w-12 h-12 border-2 border-primary bg-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-primary" style={{fontVariationSettings: "'FILL' 1"}}>shield</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border-4 border-outline-variant p-8 pt-12 shadow-xl shadow-surface-dim relative">
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-primary uppercase font-headline tracking-tighter">Pixel Quest</h1>
            <div className="inline-block bg-secondary text-surface-container-lowest font-pixel text-[8px] uppercase tracking-widest px-2 py-1 mt-2">
              Level 1 Auth
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-error-container text-on-error-container font-pixel text-[10px] p-3 text-center border-2 border-error animate-pulse">
                {error}
              </div>
            )}

            {!isLogin && (
              <div className="space-y-2 relative">
                <label className="block font-headline font-bold text-xs uppercase text-on-surface-variant tracking-wider">Hero Avatar (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAvatar(e.target.files[0])}
                  className="w-full bg-surface border-2 border-outline-variant p-2 font-body text-xs focus:outline-none focus:border-primary transition-colors text-on-surface file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-xs file:font-headline file:font-bold file:bg-primary file:text-white hover:file:bg-primary-fixed-variant"
                />
              </div>
            )}

            <div className="space-y-2 relative">
              <label className="block font-headline font-bold text-xs uppercase text-on-surface-variant tracking-wider">Hero Name</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">person</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="hero_name"
                  className="w-full bg-surface border-2 border-outline-variant p-3 pl-10 font-body text-sm focus:outline-none focus:border-primary transition-colors text-on-surface"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 relative">
              <div className="flex justify-between items-end">
                <label className="block font-headline font-bold text-xs uppercase text-on-surface-variant tracking-wider">Secret Password</label>
                {isLogin && <a href="#" className="font-headline text-[10px] uppercase text-primary font-bold hover:underline">Forgot?</a>}
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">lock</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface border-2 border-outline-variant p-3 pl-10 pr-10 font-body text-sm focus:outline-none focus:border-primary transition-colors text-on-surface"
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm hover:text-primary transition-colors"
                >
                  <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            {isLogin && (
              <div className="flex items-center gap-2">
                <input type="checkbox" id="keep-signed" className="w-4 h-4 border-2 border-outline-variant rounded-sm text-primary focus:ring-primary bg-surface" />
                <label htmlFor="keep-signed" className="text-xs text-on-surface-variant font-headline">Keep me signed in</label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full ${loading ? 'bg-outline' : 'bg-primary'} text-white font-headline font-black uppercase tracking-widest text-sm p-4 pixel-button-shadow flex items-center justify-center gap-2 hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all`}
            >
              {loading ? 'Processing...' : (isLogin ? 'Enter Game' : 'Join Realm')} <span className="material-symbols-outlined text-sm">login</span>
            </button>
          </form>

          <div className="mt-8 border-t-2 border-outline-variant pt-6 text-center space-y-4">
            <p className="text-xs text-on-surface-variant font-headline">
              {isLogin ? 'New to the realm?' : 'Already a hero?'}
            </p>
            <button
              onClick={toggleMode}
              className="w-full bg-surface text-secondary-fixed-variant border-2 border-secondary font-headline font-bold uppercase tracking-widest text-sm p-3 hover:bg-secondary-container transition-colors"
            >
              {isLogin ? 'Create New Hero' : 'Return to Login'}
            </button>
          </div>

        </div>

        {/* Server Info Footer */}
        <div className="flex justify-between items-center text-[8px] font-pixel text-outline mt-2 px-2 uppercase">
          <div className="flex gap-4">
            <div>
              <span className="text-on-surface-variant opacity-50 block mb-1">Region</span>
              <span className="text-on-surface">Global-West-1</span>
            </div>
            <div>
               <span className="text-on-surface-variant opacity-50 block mb-1">Ping</span>
               <span className="text-primary">24ms</span>
            </div>
          </div>
          <div className="text-on-surface-variant opacity-50">V2.4.0-STABLE</div>
        </div>
        
      </div>
    </div>
  );
};

export default Login;
