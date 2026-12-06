import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, Cloud, AlertCircle, Swords, Loader2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';
import {
  isSupabaseConfigured,
  signInWithCloud,
  signUpWithCloud,
  signInWithGoogleCloud
} from '../services/supabase';

export const LoginView: React.FC = () => {
  const { login, setAuthenticatedUser } = useGame();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [safetyConfirmed, setSafetyConfirmed] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = username.trim();
    const cleanEmail = email.trim();

    if (!cleanName && (isRegister || !isSupabaseConfigured)) {
      setError('Please enter your own player name.');
      return;
    }
    if (!safetyConfirmed) {
      setError('Please confirm you agree to Community Safety rules.');
      return;
    }

    // If Supabase Cloud Auth is configured and email/password provided, use real cloud auth
    if (isSupabaseConfigured && cleanEmail && password) {
      setIsLoading(true);
      const res = isRegister
        ? await signUpWithCloud(cleanEmail, password, cleanName)
        : await signInWithCloud(cleanEmail, password);
      setIsLoading(false);

      if (res.error) {
        sound.playFail();
        setError(res.error);
        return;
      }
      if (res.user) {
        sound.playSuccess();
        setAuthenticatedUser(res.user);
        return;
      }
    }

    // Direct local/session player sign-in (strictly uses the user's entered name, zero defaults)
    if (!cleanName) {
      setError('Please enter your player name to continue.');
      return;
    }
    login(cleanName, cleanEmail || undefined);
  };

  const handleGoogleAuth = async () => {
    setError('');
    sound.playClick();
    if (!isSupabaseConfigured) {
      setError('Google Cloud Sign-In requires Supabase Cloud credentials in .env. Enter your Player Name above to continue.');
      return;
    }
    setIsLoading(true);
    const res = await signInWithGoogleCloud();
    setIsLoading(false);
    if (res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="relative z-10 min-h-[80vh] flex items-center justify-center px-4 py-10 font-pixel select-none">
      <div className="w-full max-w-md mc-panel p-6 sm:p-8 space-y-5">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mc-slot w-14 h-14 mx-auto flex items-center justify-center bg-[#222]">
            <Swords className="w-6 h-6 text-emerald-400" />
          </div>
          <h2 className="font-mc text-lg sm:text-xl text-yellow-300 mc-text-shadow">
            {isRegister ? 'CREATE PLAYER PROFILE' : 'PLAYER SIGN IN'}
          </h2>
          <p className="text-xs text-slate-300">
            {isRegister
              ? 'Register your personal player profile so only your progress is tracked.'
              : 'Sign in with your own name or cloud account to load your personal stats.'}
          </p>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#161616] border border-[#444] text-[10px]">
            <Cloud className={`w-3.5 h-3.5 ${isSupabaseConfigured ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span className={isSupabaseConfigured ? 'text-emerald-400' : 'text-amber-300'}>
              {isSupabaseConfigured ? 'Cloud Sync Active (Supabase)' : 'Local Profile Mode (Add Supabase API for Cloud Sync)'}
            </span>
          </div>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 p-1 bg-[#141111] border border-[#444]">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setIsRegister(false);
              setError('');
            }}
            className={`py-2 text-[11px] font-mc transition-all ${
              !isRegister ? 'bg-[#2ecc71] text-black' : 'text-slate-400 hover:text-white'
            }`}
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setIsRegister(true);
              setError('');
            }}
            className={`py-2 text-[11px] font-mc transition-all ${
              isRegister ? 'bg-[#2ecc71] text-black' : 'text-slate-400 hover:text-white'
            }`}
          >
            SIGN UP
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-950/80 border-2 border-red-500 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mc text-yellow-300 mb-1.5">
              Your Player Name {(isRegister || !isSupabaseConfigured) ? '*' : '(Optional for Email Sign-In)'}
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-emerald-400" />
              <input
                type="text"
                required={isRegister || !isSupabaseConfigured}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your real name or tag..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mc text-yellow-300 mb-1.5">
              Email Address {isSupabaseConfigured ? '*' : '(Optional)'}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-cyan-400" />
              <input
                type="email"
                required={isSupabaseConfigured}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          {isSupabaseConfigured && (
            <div>
              <label className="block text-[11px] font-mc text-yellow-300 mb-1.5">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-rose-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (min 6 chars)..."
                  className="w-full pl-10 pr-4 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
                />
              </div>
            </div>
          )}

          {/* Safety checkbox */}
          <label className="flex items-start gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={safetyConfirmed}
              onChange={(e) => setSafetyConfirmed(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-emerald-500 rounded"
            />
            <span className="text-[11px] text-slate-300">
              I agree to Community Safety Guidelines and fair-play verification rules.
            </span>
          </label>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="mc-btn-emerald w-full py-3.5 text-xs font-mc tracking-wider uppercase flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>{isRegister ? 'CREATE MY PROFILE' : 'ENTER AS THIS PLAYER'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {isSupabaseConfigured && (
          <>
            <div className="my-4 flex items-center gap-3">
              <div className="h-px bg-[#444] flex-1" />
              <span className="text-[10px] text-slate-400 uppercase font-mc">or</span>
              <div className="h-px bg-[#444] flex-1" />
            </div>

            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isLoading}
              className="mc-btn w-full py-2.5 text-xs flex items-center justify-center gap-2"
            >
              <span>Continue with Google (Cloud)</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
