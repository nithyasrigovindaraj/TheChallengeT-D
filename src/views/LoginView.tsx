import React, { useState } from 'react';
import { Zap, Mail, Lock, User, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const LoginView: React.FC = () => {
  const { login, setCurrentView } = useGame();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      alert('Please enter a username');
      return;
    }
    if (!ageConfirmed) {
      alert('Please confirm you agree to Truthverse Community Safety & Age rules.');
      return;
    }
    login(username.trim(), email.trim(), false);
  };

  const handleGuestLogin = () => {
    sound.playClick();
    login('Guest_' + Math.floor(100 + Math.random() * 900), undefined, true);
  };

  const handleGoogleAuth = () => {
    sound.playSuccess();
    login('GoogleUser_' + Math.floor(10 + Math.random() * 90), 'user@gmail.com', false);
  };

  return (
    <div className="relative z-10 min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md p-8 rounded-3xl bg-slate-900/80 backdrop-blur-2xl border border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.2)]">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-purple-600 to-cyan-400 p-0.5 mb-3 shadow-glow-purple">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Zap className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
          <h2 className="text-2xl font-black font-['Orbitron'] text-white">
            {isRegister ? 'JOIN THE TRUTHVERSE' : 'AUTHENTICATE'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isRegister ? 'Create your unique gamer identity and start climbing the ranks' : 'Log into your profile to continue your journey'}
          </p>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-950 border border-white/10 mb-6">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setIsRegister(false);
            }}
            className={`py-2 text-xs font-bold font-['Orbitron'] rounded-lg transition-all ${
              !isRegister ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setIsRegister(true);
            }}
            className={`py-2 text-xs font-bold font-['Orbitron'] rounded-lg transition-all ${
              isRegister ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            SIGN UP
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Gamer Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. CyberValkyrie"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pilot@truthverse.io"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>

          {/* Age and safety checkbox */}
          <label className="flex items-start gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => setAgeConfirmed(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-purple-500 rounded"
            />
            <span className="text-[11px] text-slate-400">
              I confirm I am of appropriate age and agree to TRUTHVERSE safety guidelines.
            </span>
          </label>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold font-['Orbitron'] text-xs tracking-wider uppercase shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <span>{isRegister ? 'CREATE ACCOUNT' : 'ENTER TRUTHVERSE'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px bg-white/10 flex-1" />
          <span className="text-[10px] text-slate-500 uppercase font-mono">or quick connect</span>
          <div className="h-px bg-white/10 flex-1" />
        </div>

        {/* Google Auth & Guest Mode */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleGoogleAuth}
            className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-white/10 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5c1.7 0 3 .6 4 1.5l3-3C17.2 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
              />
              <path
                fill="#FBBC05"
                d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.8s.2-2.1.4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <button
            type="button"
            onClick={handleGuestLogin}
            className="w-full py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold font-['Orbitron'] flex items-center justify-center gap-2 transition-colors"
          >
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>PLAY INSTANTLY AS GUEST</span>
          </button>
        </div>
      </div>
    </div>
  );
};

