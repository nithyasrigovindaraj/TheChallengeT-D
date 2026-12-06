import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  HelpCircle, 
  Clock, 
  SkipForward, 
  Award, 
  Check, 
  Sparkles, 
  Mic, 
  Video, 
  Crown, 
  LogOut, 
  Flag,
  ArrowRight,
  Send,
  Copy,
  CheckCircle2,
  Share2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  Bot
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { VideoGrid } from '../components/VideoGrid';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { ReportModal } from '../components/ReportModal';
import { PlayerSpinWheel } from '../components/PlayerSpinWheel';
import { DrawAndGuessArena } from '../components/DrawAndGuessArena';
import { getCardForLevel } from '../data/levelQuestions';
import { RANDOM_PARTY_POSTERS } from '../data/partyPosters';
import { sound } from '../services/soundEngine';
import { SubmissionType } from '../types/game';
import { evaluateDareProof } from '../services/aiDareEvaluator';

export const GameRoomView: React.FC = () => {
  const {
    user,
    activeRoom,
    triggerSyncSpin,
    spinPlayerWheelResult,
    sendQuestionToPlayer,
    submitChallengerResponse,
    markChallengeCompleted,
    disagreeChallenge,
    nextRoundWheel,
    advanceToNextLevel,
    skipTurn,
    leaveRoom,
    setCurrentView
  } = useGame();

  // Custom question writing state for Question Giver
  const [customQuestion, setCustomQuestion] = useState('');
  const [activeChoiceTab, setActiveChoiceTab] = useState<'suggested' | 'custom'>('suggested');
  const [copiedLink, setCopiedLink] = useState(false);

  // Challenger submission states
  const [truthAnswerText, setTruthAnswerText] = useState('');
  const [selectedDareProofTab, setSelectedDareProofTab] = useState<'live' | 'photo' | 'draw' | 'audio'>('live');
  const [dareLiveNote, setDareLiveNote] = useState('');
  const [attachedPhotoProof, setAttachedPhotoProof] = useState<string | null>(null);
  const [attachedPhotoFile, setAttachedPhotoFile] = useState<File | null>(null);
  const [isCheckingPhotoAI, setIsCheckingPhotoAI] = useState(false);
  const [photoAiError, setPhotoAiError] = useState<string | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioTimer, setAudioTimer] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);

  // Modals & UI states
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [showVideoDrawer, setShowVideoDrawer] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(60);

  // Audio timer ticker
  useEffect(() => {
    let interval: any;
    if (isRecordingAudio) {
      interval = setInterval(() => setAudioTimer(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRecordingAudio]);

  // Turn timer countdown
  useEffect(() => {
    if (!activeRoom || activeRoom.status === 'ended' || activeRoom.status === 'level_completed') return;
    setTimeLeft(activeRoom.turnDuration || 60);

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        if (prev <= 5) {
          sound.playCountdownTick(true);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeRoom?.status, activeRoom?.targetPlayerId, activeRoom?.currentRound]);

  if (!activeRoom) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4">
        <p className="text-slate-400 mb-4 font-['Plus_Jakarta_Sans']">No active room session in progress.</p>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium text-xs tracking-wider border border-white/20 transition-all"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  // Draw & Guess (Skribbl.io Mode) View
  if (activeRoom.mode === 'draw_guess') {
    return <DrawAndGuessArena />;
  }

  // Identify roles
  const giverPlayer = activeRoom.players.find(p => p.id === activeRoom.giverPlayerId) || activeRoom.players[0];
  const targetPlayer = activeRoom.players.find(p => p.id === activeRoom.targetPlayerId) || activeRoom.players[1] || activeRoom.players[0];
  const isGiver = user.id === activeRoom.giverPlayerId || (activeRoom.hostId === user.id && !activeRoom.players.some(p => p.id === activeRoom.giverPlayerId));
  const isTarget = user.id === activeRoom.targetPlayerId;
  const isHost = activeRoom.hostId === user.id;
  const userSkipsLeft = activeRoom.players.find(p => p.id === user.id)?.skipsRemaining ?? 2;

  // Level & Round questions
  const suggestedTruth = getCardForLevel(activeRoom.selectedLevel || 1, activeRoom.currentRound || 1, 'truth');
  const suggestedDare = getCardForLevel(activeRoom.selectedLevel || 1, activeRoom.currentRound || 1, 'dare');

  // Copy invitation link
  const copyRoomLink = () => {
    sound.playClick();
    const shareUrl = `${window.location.origin}?room=${activeRoom.code}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Voice recording handlers
  const startVoiceRecording = async () => {
    sound.playClick();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(audioUrl);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecordingAudio(true);
      setAudioTimer(0);
    } catch (err) {
      alert("Microphone access unavailable. Check browser permissions.");
    }
  };

  const stopVoiceRecording = () => {
    sound.playClick();
    if (mediaRecorder && isRecordingAudio) {
      mediaRecorder.stop();
      setIsRecordingAudio(false);
    }
  };

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-2.5 sm:px-4 py-3 sm:py-4 space-y-4 sm:space-y-6 animate-fadeIn">
      
      {/* 1. Sleek Apple-Style Frosted Capsule Dock (HUD) */}
      <div className="p-3.5 sm:p-4 rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-wrap items-center justify-between gap-3">
        
        {/* Room Code & Copy Link Pill */}
        <div className="flex items-center gap-2">
          <button
            onClick={copyRoomLink}
            className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-mono font-medium transition-all group"
            title="Click to copy invite link"
          >
            <Share2 className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>ROOM #{activeRoom.code}</span>
            {copiedLink ? (
              <span className="text-[10px] text-emerald-400 font-bold">COPIED!</span>
            ) : (
              <Copy className="w-3 h-3 text-slate-400 group-hover:text-white" />
            )}
          </button>

          <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-purple-500/10 text-purple-300 border border-purple-500/20">
            {activeRoom.mode}
          </span>
        </div>

        {/* 5-Question Segmented Progress Indicator (Clean, No bulky level pill) */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/[0.03] border border-white/5">
          <span className="text-[11px] font-semibold text-slate-300 tracking-wide">
            QUESTION {activeRoom.currentRound} OF 5
          </span>
          <div className="flex items-center gap-1.5 ml-1">
            {[1, 2, 3, 4, 5].map((q) => (
              <div
                key={q}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  q < activeRoom.currentRound
                    ? 'w-5 bg-emerald-400'
                    : q === activeRoom.currentRound
                    ? 'w-7 bg-cyan-400 shadow-[0_0_8px_#00F5D4]'
                    : 'w-2.5 bg-white/10'
                }`}
                title={`Question ${q} of 5`}
              />
            ))}
          </div>
        </div>

        {/* Turn Timer Clock & Utility Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/[0.06] border border-white/10 font-mono text-xs">
            <Clock className={`w-3.5 h-3.5 ${timeLeft <= 10 ? 'text-rose-400 animate-spin' : 'text-cyan-400'}`} />
            <span className={`font-bold ${timeLeft <= 10 ? 'text-rose-400' : 'text-white'}`}>
              00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
            </span>
          </div>

          {/* Video Toggle */}
          <button
            onClick={() => setShowVideoDrawer(!showVideoDrawer)}
            className={`p-2 rounded-2xl border transition-all ${
              showVideoDrawer
                ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300 shadow-[0_0_15px_rgba(0,245,212,0.3)]'
                : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-slate-300'
            }`}
            title="Toggle Live Video Grid"
          >
            <Video className="w-4 h-4" />
          </button>

          {/* Safety Report */}
          <button
            onClick={() => setIsReportOpen(true)}
            className="p-2 rounded-2xl bg-white/[0.05] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-white/10 transition-colors"
            title="Report"
          >
            <Flag className="w-4 h-4" />
          </button>

          {/* Leave Room */}
          <button
            onClick={leaveRoom}
            className="p-2 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white border border-white/10 transition-colors"
            title="Exit Match"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Video Grid Drawer (Collapsible) */}
      {showVideoDrawer && (
        <div className="animate-fadeIn p-4 rounded-3xl backdrop-blur-2xl bg-slate-950/70 border border-white/10 shadow-2xl">
          <VideoGrid />
        </div>
      )}

      {/* ========================================================
          PHASE 1: PLAYER SPIN WHEEL (activeRoom.status === 'wheel_spin')
          Picks which player takes the hot seat!
          ======================================================== */}
      {activeRoom.status === 'wheel_spin' && (
        <div className="py-6 flex flex-col items-center justify-center animate-fadeIn">
          <div className="w-full max-w-xl p-8 rounded-3xl backdrop-blur-3xl bg-slate-950/60 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
            <PlayerSpinWheel
              players={activeRoom.players}
              canSpin={isGiver}
              spinningPlayerName={giverPlayer.username}
              excludePlayerId={activeRoom.giverPlayerId}
              syncedSpinEvent={activeRoom.spinEvent}
              onTriggerSpin={(targetPlayer, finalAngle) => {
                triggerSyncSpin(targetPlayer, finalAngle);
              }}
              onSelectPlayer={(selectedPlayer) => {
                spinPlayerWheelResult(selectedPlayer);
              }}
            />

            {/* Match Players Roster Pills */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <span className="block text-[10px] text-slate-400 font-mono uppercase mb-3 text-center">
                Connected Squad ({activeRoom.players.length} Players)
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {activeRoom.players.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-xl bg-white/[0.04] border border-white/10"
                  >
                    <img src={p.avatar} alt={p.username} className="w-5 h-5 rounded-full object-cover" />
                    <span className="text-xs text-white font-medium">{p.username}</span>
                    <span className="text-[10px] text-cyan-400 font-mono font-bold">{p.score} pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          PHASE 2: QUESTION SELECTION / CRAFTING (status === 'question_select')
          Question giver chooses Truth or Dare (distinct for level)
          or types a custom challenge, then clicks "Send Question"
          ======================================================== */}
      {activeRoom.status === 'question_select' && (
        <div className="py-6 flex flex-col items-center justify-center animate-fadeIn w-full max-w-2xl mx-auto">
          <div className="w-full p-6 sm:p-8 rounded-3xl backdrop-blur-3xl bg-slate-950/70 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] space-y-6">
            
            {/* Target Challenger Banner */}
            <div className="p-4 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={targetPlayer.avatar}
                    alt={targetPlayer.username}
                    className="w-12 h-12 rounded-2xl object-cover border-2 border-cyan-400 shadow-[0_0_15px_rgba(0,245,212,0.4)]"
                  />
                  <span className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-cyan-400 text-slate-950">
                    <Sparkles className="w-3 h-3" />
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-cyan-300 font-mono font-bold uppercase tracking-wider block">
                    ON THE HOT SEAT
                  </span>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    {targetPlayer.username}
                  </h3>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-mono block">Current Score</span>
                <span className="text-sm font-bold font-mono text-cyan-400">{targetPlayer.score} pts</span>
              </div>
            </div>

            {/* If user is the Question Giver: Show the Choice Console */}
            {isGiver ? (
              <div className="space-y-5">
                <div className="text-center space-y-1">
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-medium tracking-wide bg-white/[0.06] border border-white/10 text-purple-300">
                    YOUR TURN TO ASK
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Choose or Write a Challenge for {targetPlayer.username}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Select a level-tailored challenge or write your own custom question!
                  </p>
                </div>

                {/* Sub-tabs: Suggested Cards vs Custom Prompt */}
                <div className="grid grid-cols-2 p-1 rounded-2xl bg-white/[0.04] border border-white/10 text-xs font-medium">
                  <button
                    onClick={() => setActiveChoiceTab('suggested')}
                    className={`py-2 rounded-xl transition-all ${
                      activeChoiceTab === 'suggested'
                        ? 'bg-white/10 text-white font-bold shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Curated Level Cards
                  </button>
                  <button
                    onClick={() => setActiveChoiceTab('custom')}
                    className={`py-2 rounded-xl transition-all ${
                      activeChoiceTab === 'custom'
                        ? 'bg-white/10 text-white font-bold shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Write Custom Challenge
                  </button>
                </div>

                {activeChoiceTab === 'suggested' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* TRUTH Option Card */}
                    <div className="p-5 rounded-2xl backdrop-blur-xl bg-gradient-to-b from-cyan-950/30 to-slate-950/70 border border-cyan-400/30 shadow-[0_10px_30px_rgba(0,245,212,0.15)] flex flex-col justify-between space-y-4 hover:border-cyan-400/60 transition-all">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                            TRUTH • {suggestedTruth.category}
                          </span>
                          <span className="text-[11px] font-mono text-cyan-300 font-bold">+35 PTS</span>
                        </div>
                        <p className="text-sm font-semibold text-white leading-relaxed">
                          "{suggestedTruth.description}"
                        </p>
                      </div>

                      <button
                        onClick={() => sendQuestionToPlayer('truth')}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-500 hover:from-cyan-300 hover:to-teal-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-400/20 flex items-center justify-center gap-2 active:scale-95 transition-all"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Truth to {targetPlayer.username}</span>
                      </button>
                    </div>

                    {/* DARE Option Card */}
                    <div className="p-5 rounded-2xl backdrop-blur-xl bg-gradient-to-b from-pink-950/30 to-slate-950/70 border border-pink-500/30 shadow-[0_10px_30px_rgba(255,0,127,0.15)] flex flex-col justify-between space-y-4 hover:border-pink-500/60 transition-all">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                            DARE • {suggestedDare.category}
                          </span>
                          <span className="text-[11px] font-mono text-pink-300 font-bold">+50 PTS</span>
                        </div>
                        <p className="text-sm font-semibold text-white leading-relaxed">
                          "{suggestedDare.description}"
                        </p>
                      </div>

                      <button
                        onClick={() => sendQuestionToPlayer('dare')}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2 active:scale-95 transition-all"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Dare to {targetPlayer.username}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Custom Input Option */
                  <div className="space-y-3">
                    {/* Quick Poster Idea Chips */}
                    <div className="text-left space-y-1.5">
                      <span className="text-[10px] font-mono text-purple-300 uppercase tracking-wider flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-cyan-300" />
                        <span>Quick Ideas From Trending Posters:</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {RANDOM_PARTY_POSTERS.slice(0, 5).map((poster) => (
                          <button
                            key={poster.id}
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setCustomQuestion(poster.content);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 hover:border-cyan-400/40 text-[11px] text-slate-300 hover:text-white transition-all text-left"
                          >
                            {poster.badge.split(' ')[0]} {poster.title}
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      value={customQuestion}
                      onChange={(e) => setCustomQuestion(e.target.value)}
                      placeholder={`Type your custom Truth or Dare for ${targetPlayer.username}...`}
                      className="w-full p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => {
                          if (!customQuestion.trim()) return alert("Please type a question first!");
                          sendQuestionToPlayer('truth', customQuestion.trim());
                        }}
                        className="py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send as Truth</span>
                      </button>

                      <button
                        onClick={() => {
                          if (!customQuestion.trim()) return alert("Please type a challenge first!");
                          sendQuestionToPlayer('dare', customQuestion.trim());
                        }}
                        className="py-3 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send as Dare</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Spectator / Challenger Waiting View */
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-300 shadow-[0_0_30px_rgba(168,85,247,0.3)] animate-pulse">
                  <Sparkles className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    {giverPlayer.username} is preparing a challenge for {targetPlayer.username}...
                  </h3>
                  <p className="text-xs text-slate-400">
                    Get ready! The challenge will be digitally beamed onto everyone's screen in real-time.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          PHASE 3: DIGITAL QUESTION DISPLAY & ANSWERING (status === 'answering')
          Digitally displayed on screen to another to answer it!
          Once completed, the Question Giver clicks the "Completed" button!
          ======================================================== */}
      {activeRoom.status === 'answering' && activeRoom.displayedQuestion && (
        <div className="py-4 flex flex-col items-center justify-center animate-fadeIn w-full max-w-2xl mx-auto space-y-6">
          
          {/* DIGITAL SCREEN CARD (Displayed simultaneously to everyone) */}
          <div className="w-full p-8 rounded-3xl backdrop-blur-3xl bg-gradient-to-b from-slate-900/90 via-slate-950/90 to-slate-900/90 border-2 border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.7)] space-y-6 text-center relative overflow-hidden">
            
            {/* Top Glowing Ambient Accents */}
            <div className={`absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-36 rounded-full blur-3xl pointer-events-none ${
              activeRoom.displayedQuestion.type === 'dare' ? 'bg-pink-500/20' : 'bg-cyan-400/20'
            }`} />

            {/* Header Tag */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider ${
                activeRoom.displayedQuestion.type === 'dare'
                  ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                  : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              }`}>
                {activeRoom.displayedQuestion.type === 'dare' ? <Flame className="w-3.5 h-3.5" /> : <HelpCircle className="w-3.5 h-3.5" />}
                <span>{activeRoom.displayedQuestion.type.toUpperCase()} CHALLENGE</span>
              </span>

              <span className="text-xs font-mono text-cyan-300 font-bold">
                +{activeRoom.displayedQuestion.points} POINTS
              </span>
            </div>

            {/* Challenger in the Hot Seat Callout */}
            <div className="flex items-center justify-center gap-3">
              <span className="text-xs text-slate-400 font-mono">FOR:</span>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">
                <span className="text-xs font-bold text-white tracking-wide">
                  {activeRoom.displayedQuestion.targetName}
                </span>
              </div>
              <span className="text-xs text-slate-500 font-mono">• Given by {activeRoom.displayedQuestion.giverName}</span>
            </div>

            {/* The Big Digital Question Screen */}
            <div className="py-4 px-2">
              <p className="text-xl sm:text-2xl font-bold text-white font-['Plus_Jakarta_Sans'] leading-relaxed tracking-tight">
                "{activeRoom.displayedQuestion.text}"
              </p>
            </div>

            {/* ================================================================
                CHALLENGER SUBMISSION & LIVE BROADCAST DISPLAY (Requirement #1)
                The submitted answer is beamed live and visible to all players!
                ================================================================ */}
            
            {activeRoom.submittedAnswer ? (
              /* --- SUBMISSION DISPLAY (VISIBLE TO ALL PLAYERS IN THE ROOM) --- */
              <div className="pt-6 border-t border-white/10 space-y-5 animate-fadeIn">
                <div className="p-6 rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-cyan-400/40 shadow-[0_0_30px_rgba(0,245,212,0.2)] text-center space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                      <span>{activeRoom.submittedAnswer.playerName.toUpperCase()}'S SUBMISSION</span>
                    </span>

                    <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wide">
                      VISIBLE TO ENTIRE SQUAD
                    </span>
                  </div>

                  {/* Render based on submission type */}
                  {activeRoom.submittedAnswer.type === 'photo' ? (
                    <div className="space-y-2">
                      <img
                        src={activeRoom.submittedAnswer.content}
                        alt="Photo proof"
                        className="max-h-64 sm:max-h-80 mx-auto rounded-2xl border-2 border-pink-400/50 shadow-lg object-contain"
                      />
                      {activeRoom.submittedAnswer.aiEvaluation && (
                        <div className="flex items-center justify-center gap-2 pt-1">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#102416] border border-emerald-500/50 text-[10px] text-emerald-300 font-pixel">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>
                              Redstone AI Verified: {activeRoom.submittedAnswer.aiEvaluation.overallConfidence}% Confidence • {activeRoom.submittedAnswer.aiEvaluation.aiGeneratedRisk}% AI Risk
                            </span>
                          </span>
                        </div>
                      )}
                      {activeRoom.submittedAnswer.note && (
                        <p className="text-xs text-slate-300 italic">"{activeRoom.submittedAnswer.note}"</p>
                      )}
                    </div>
                  ) : activeRoom.submittedAnswer.type === 'drawing' ? (
                    <div className="space-y-2">
                      <img
                        src={activeRoom.submittedAnswer.content}
                        alt="Drawing proof"
                        className="max-h-64 sm:max-h-80 mx-auto rounded-2xl border-2 border-cyan-400/50 shadow-lg bg-slate-950"
                      />
                      <span className="text-[10px] text-cyan-300 font-mono">Neon Drawing Proof</span>
                    </div>
                  ) : activeRoom.submittedAnswer.type === 'voice' ? (
                    <div className="py-4 space-y-2 text-center">
                      <audio src={activeRoom.submittedAnswer.content} controls className="mx-auto" />
                      <span className="text-xs text-purple-300 font-mono block">Voice Revelation Captured</span>
                    </div>
                  ) : (
                    /* Text / Completion Note */
                    <div className="py-3 px-4 rounded-2xl bg-slate-950/80 border border-white/10 text-center">
                      <p className="text-lg sm:text-xl font-bold text-white font-['Plus_Jakarta_Sans'] leading-relaxed">
                        "{activeRoom.submittedAnswer.content}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Question Giver Verification Hub */}
                {isGiver ? (
                  <div className="space-y-3 pt-2">
                    <p className="text-xs text-slate-400">
                      Review {activeRoom.submittedAnswer.playerName}'s submission above. Once satisfied, click Completed to award points!
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        onClick={() => markChallengeCompleted(false)}
                        className="py-3.5 px-3 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-400/25 flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Accept (+{activeRoom.displayedQuestion.points} Pts)</span>
                      </button>

                      <button
                        onClick={() => markChallengeCompleted(true)}
                        className="py-3.5 px-3 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-purple-500/25 flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                      >
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>Epic (+25 Bonus)</span>
                      </button>

                      {/* DISAGREE OPTION (Requirement 4: Minus Points for the player with assigned task) */}
                      <button
                        onClick={() => disagreeChallenge(20)}
                        className="py-3.5 px-3 rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30 flex items-center justify-center gap-1.5 active:scale-95 transition-all border border-red-400/40"
                      >
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>Disagree (-20 Pts)</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-xs font-mono text-purple-300">
                    Waiting for {activeRoom.displayedQuestion.giverName} to review the submission and click Completed...
                  </div>
                )}
              </div>
            ) : (
              /* --- SUBMISSION ENTRY FORM (WHEN CHALLENGER HAS NOT SUBMITTED YET) --- */
              <div className="pt-6 border-t border-white/10 space-y-4">
                
                {isTarget ? (
                  /* 1. CHALLENGER ON THE HOT SEAT: SUBMIT TRUTH OR DARE */
                  <div className="space-y-4 text-left">
                    <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-center space-y-1">
                      <span className="text-xs font-bold text-white block">
                        You're on the Hot Seat! Submit your answer or proof below:
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Once submitted, your answer will be displayed to all players in the room!
                      </p>
                    </div>

                    {activeRoom.displayedQuestion.type === 'truth' ? (
                      /* TRUTH SUBMISSION INTERFACE */
                      <div className="space-y-3">
                        <textarea
                          rows={3}
                          value={truthAnswerText}
                          onChange={(e) => setTruthAnswerText(e.target.value)}
                          placeholder="Type your authentic answer to this Truth question..."
                          className="w-full p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
                        />

                        {/* Optional voice memo */}
                        <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] border border-white/10">
                          <span className="text-xs text-slate-300 font-medium">Or Voice Answer:</span>
                          {isRecordingAudio ? (
                            <button
                              type="button"
                              onClick={stopVoiceRecording}
                              className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-bold animate-pulse"
                            >
                              Stop Recording (00:{audioTimer < 10 ? '0' : ''}${audioTimer})
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={startVoiceRecording}
                              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/10"
                            >
                              {recordedAudioUrl ? 'Re-record' : 'Record Voice'}
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (!truthAnswerText.trim() && !recordedAudioUrl) {
                              return alert("Please type your answer or record audio before submitting!");
                            }
                            if (recordedAudioUrl) {
                              submitChallengerResponse('voice', recordedAudioUrl, truthAnswerText.trim());
                            } else {
                              submitChallengerResponse('text', truthAnswerText.trim());
                            }
                          }}
                          className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-400/25 flex items-center justify-center gap-2 active:scale-95 transition-all"
                        >
                          <Send className="w-4 h-4" />
                          <span>Submit Truth Answer to Room</span>
                        </button>
                      </div>
                    ) : (
                      /* DARE SUBMISSION INTERFACE */
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 p-1 rounded-2xl bg-white/[0.04] border border-white/10 text-xs font-medium gap-1">
                          {[
                            { id: 'live', label: 'Done Live' },
                            { id: 'photo', label: 'Photo Proof' },
                            { id: 'draw', label: 'Draw Neon' },
                            { id: 'audio', label: 'Audio Proof' }
                          ].map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setSelectedDareProofTab(t.id as any)}
                              className={`py-2 rounded-xl transition-all ${
                                selectedDareProofTab === t.id
                                  ? 'bg-white/10 text-white font-bold'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        {selectedDareProofTab === 'live' && (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={dareLiveNote}
                              onChange={(e) => setDareLiveNote(e.target.value)}
                              placeholder="e.g. Completed live on camera / in person!"
                              className="w-full px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-pink-500 transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                submitChallengerResponse('completion', dareLiveNote.trim() || 'Completed live in room!');
                              }}
                              className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 active:scale-95 transition-all"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Submit Completion Proof</span>
                            </button>
                          </div>
                        )}

                        {selectedDareProofTab === 'photo' && (
                          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-center">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  setAttachedPhotoFile(file);
                                  setPhotoAiError(null);
                                  const reader = new FileReader();
                                  reader.onload = () => setAttachedPhotoProof(reader.result as string);
                                  reader.readAsDataURL(file);
                                }
                              }}
                              className="text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-pink-500 file:text-white hover:file:bg-pink-400"
                            />
                            {photoAiError && (
                              <div className="p-2.5 bg-red-950/90 border border-red-500 text-red-200 text-xs rounded-xl">
                                {photoAiError}
                              </div>
                            )}
                            {attachedPhotoProof && (
                              <div>
                                <img src={attachedPhotoProof} alt="Proof" className="max-h-48 mx-auto rounded-xl border border-pink-400/50 mt-2" />
                                <button
                                  type="button"
                                  disabled={isCheckingPhotoAI}
                                  onClick={async () => {
                                    setIsCheckingPhotoAI(true);
                                    setPhotoAiError(null);
                                    const evalRes = await evaluateDareProof(
                                      attachedPhotoFile || attachedPhotoProof,
                                      activeRoom.displayedQuestion?.text || '',
                                      'photo'
                                    );
                                    setIsCheckingPhotoAI(false);
                                    if (evalRes.status === 'rejected') {
                                      sound.playFail();
                                      setPhotoAiError(evalRes.verdictSummary);
                                      return;
                                    }
                                    submitChallengerResponse('photo', attachedPhotoProof, undefined, {
                                      status: evalRes.status,
                                      overallConfidence: evalRes.overallConfidence,
                                      aiGeneratedRisk: evalRes.aiGeneratedRisk,
                                      verdictTitle: evalRes.verdictTitle
                                    });
                                  }}
                                  className="mt-3 w-full py-3 rounded-2xl bg-pink-500 hover:bg-pink-400 text-white font-bold text-xs uppercase tracking-wider shadow-md active:scale-95 transition-all"
                                >
                                  {isCheckingPhotoAI ? 'Running Redstone AI Check...' : 'Verify with AI & Submit Photo Proof'}
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {selectedDareProofTab === 'draw' && (
                          <div className="space-y-3">
                            <DrawingCanvas
                              onSaveDrawing={(dataUrl) => {
                                submitChallengerResponse('drawing', dataUrl);
                              }}
                            />
                          </div>
                        )}

                        {selectedDareProofTab === 'audio' && (
                          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-center space-y-3">
                            {isRecordingAudio ? (
                              <button
                                type="button"
                                onClick={stopVoiceRecording}
                                className="px-5 py-3 rounded-2xl bg-rose-500 text-white font-bold text-xs animate-pulse"
                              >
                                Stop Audio Recording (00:{audioTimer < 10 ? '0' : ''}${audioTimer})
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={startVoiceRecording}
                                className="px-5 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                              >
                                {recordedAudioUrl ? 'Re-record Audio' : 'Start Audio Proof'}
                              </button>
                            )}

                            {recordedAudioUrl && (
                              <div className="mt-3">
                                <audio src={recordedAudioUrl} controls className="mx-auto" />
                                <button
                                  type="button"
                                  onClick={() => submitChallengerResponse('voice', recordedAudioUrl)}
                                  className="mt-3 w-full py-3 rounded-2xl bg-pink-500 hover:bg-pink-400 text-white font-bold text-xs uppercase tracking-wider shadow-md"
                                >
                                  Submit Audio Proof to Room
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* 2. SPECTATORS AND QUESTION GIVER WAITING STATE */
                  <div className="py-6 text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-3xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shadow-[0_0_25px_rgba(0,245,212,0.3)] animate-pulse">
                      <Clock className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-white tracking-tight">
                        Waiting for {activeRoom.displayedQuestion.targetName} to submit their answer/proof...
                      </h3>
                      <p className="text-xs text-slate-400">
                        Their answer will be digitally beamed onto everyone's screen in real time.
                      </p>
                    </div>

                    {/* Question Giver Quick Bypass if answered live on video */}
                    {isGiver && (
                      <div className="pt-3 border-t border-white/5 space-y-2">
                        <p className="text-[11px] text-slate-500 font-mono">
                          Reviewing verbal answer in person or on video call?
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => markChallengeCompleted(false)}
                            className="px-5 py-2.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 font-medium text-xs tracking-wider transition-all flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Verify Verbal (+{activeRoom.displayedQuestion.points} Pts)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => disagreeChallenge(20)}
                            className="px-5 py-2.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-300 font-medium text-xs tracking-wider transition-all flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Disagree & Refute (-20 Pts)</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          PHASE 4: ROUND RESULTS & SCOREBOARD (status === 'results')
          Shows points earned and button to spin wheel for next round
          ======================================================== */}
      {activeRoom.status === 'results' && (
        <div className="py-6 flex flex-col items-center justify-center animate-fadeIn w-full max-w-lg mx-auto">
          <div className="w-full p-8 rounded-3xl backdrop-blur-3xl bg-slate-950/70 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] space-y-6 text-center">
            
            <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-400/20 text-amber-400 flex items-center justify-center border border-amber-400/40 shadow-[0_0_25px_rgba(251,191,36,0.3)]">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-xs text-cyan-300 font-mono uppercase font-bold tracking-wider">
                QUESTION {activeRoom.currentRound} OF 5 RESOLVED
              </span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                ROUND COMPLETE!
              </h2>
            </div>

            {/* Winner info callout */}
            {activeRoom.lastWinnerInfo && (
              activeRoom.lastWinnerInfo.pointsEarned < 0 ? (
                <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 space-y-1.5 text-left">
                  <span className="text-xs text-rose-300 font-mono font-bold flex items-center gap-1.5">
                    <XCircle className="w-4 h-4 text-rose-400" />
                    SOCRATIC REFUTATION & PENALTY
                  </span>
                  <p className="text-xs text-rose-100">
                    ❌ <strong className="text-rose-200">{activeRoom.lastWinnerInfo.targetName}</strong>'s task was refuted / disagreed by the inquisitor.
                  </p>
                  <p className="text-xs text-rose-300 font-bold">
                    Penalty: {activeRoom.lastWinnerInfo.pointsEarned} Points deducted from {activeRoom.lastWinnerInfo.targetName}!
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1 text-left">
                  <span className="text-xs text-slate-400 font-mono block">Points Awarded:</span>
                  <p className="text-xs text-white">
                    🎯 <strong className="text-cyan-300">{activeRoom.lastWinnerInfo.targetName}</strong> earned <span className="font-bold text-emerald-400">+{activeRoom.lastWinnerInfo.pointsEarned} Pts</span> for completing the {activeRoom.lastWinnerInfo.challengeType.toUpperCase()}!
                  </p>
                  <p className="text-xs text-white">
                    🚀 <strong className="text-purple-300">{activeRoom.lastWinnerInfo.giverName}</strong> earned <span className="font-bold text-emerald-400">+25 Pts</span> for posing the challenge!
                  </p>
                </div>
              )
            )}

            {/* Current Match Standings */}
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-left space-y-2">
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Match Standings:</span>
              {activeRoom.players.slice().sort((a, b) => b.score - a.score).map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-none">
                  <span className="font-medium text-white flex items-center gap-2">
                    <span className="text-slate-500 font-mono text-[11px]">#{idx + 1}</span>
                    <img src={p.avatar} alt={p.username} className="w-5 h-5 rounded-full object-cover" />
                    <span>{p.username}</span>
                  </span>
                  <span className="font-mono text-cyan-400 font-bold">{p.score} pts</span>
                </div>
              ))}
            </div>

            {/* Button to Spin Wheel for Next Round */}
            <button
              onClick={() => nextRoundWheel()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 hover:from-purple-400 hover:to-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <span>{activeRoom.currentRound >= 5 ? 'COMPLETE LEVEL & VIEW VICTORY' : `SPIN WHEEL FOR NEXT TURN (${activeRoom.currentRound + 1}/5)`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          PHASE 5: LEVEL COMPLETED!
          ======================================================== */}
      {activeRoom.status === 'level_completed' && (
        <div className="py-8 flex flex-col items-center justify-center animate-fadeIn w-full max-w-lg mx-auto">
          <div className="w-full p-8 rounded-3xl backdrop-blur-3xl bg-slate-950/70 border border-cyan-400/40 shadow-[0_20px_60px_rgba(0,245,212,0.3)] space-y-6 text-center">
            
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-cyan-400 to-purple-500 text-slate-950 flex items-center justify-center shadow-lg animate-bounce">
              <Crown className="w-10 h-10 fill-slate-950" />
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold uppercase mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>5 / 5 QUESTIONS COMPLETED</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                LEVEL CONQUERED!
              </h2>
              <p className="text-xs text-purple-300 font-mono">
                Squad credited: +{((activeRoom.selectedLevel || 1) * 20)} Coins & +150 XP!
              </p>
            </div>

            {/* Final Match Scores */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-left space-y-2">
              <span className="text-[10px] text-slate-400 uppercase font-mono">Final Match Scores:</span>
              {activeRoom.players.slice().sort((a, b) => b.score - a.score).map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-none">
                  <span className="font-semibold text-white flex items-center gap-2">
                    <span className="text-amber-400 font-bold">#{idx + 1}</span> {p.username}
                  </span>
                  <span className="font-mono text-cyan-400 font-bold">{p.score} pts</span>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-2">
              {isHost ? (
                <button
                  onClick={advanceToNextLevel}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-400/25 flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>ADVANCE TO NEXT LEVEL</span>
                </button>
              ) : (
                <p className="text-xs text-purple-300 font-mono">
                  Waiting for room host to advance to the next level...
                </p>
              )}

              <button
                onClick={leaveRoom}
                className="w-full py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 font-medium text-xs tracking-wider transition-colors"
              >
                RETURN TO DASHBOARD
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          PHASE 6: MATCH CONCLUDED
          ======================================================== */}
      {activeRoom.status === 'ended' && (
        <div className="py-8 flex flex-col items-center justify-center animate-fadeIn w-full max-w-lg mx-auto">
          <div className="w-full p-8 rounded-3xl backdrop-blur-3xl bg-slate-950/70 border border-white/10 text-center space-y-4">
            <h2 className="text-2xl font-bold text-white tracking-tight">Match Concluded</h2>
            <button
              onClick={leaveRoom}
              className="w-full py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium text-xs tracking-wider"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Safety Report Modal */}
      <ReportModal
        isOpen={isReportOpen}
        reportedUser={{ id: targetPlayer.id, name: targetPlayer.username }}
        cardContent={activeRoom.displayedQuestion?.text}
        onClose={() => setIsReportOpen(false)}
      />
    </div>
  );
};