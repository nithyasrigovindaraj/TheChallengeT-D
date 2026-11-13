import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  HelpCircle, 
  Clock, 
  SkipForward, 
  Award, 
  Check, 
  X, 
  Sparkles, 
  Mic, 
  Video, 
  Lock, 
  Eye, 
  Crown, 
  LogOut, 
  Flag,
  ArrowRight,
  Layers,
  CheckCircle2
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { VideoGrid } from '../components/VideoGrid';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { ReportModal } from '../components/ReportModal';
import { sound } from '../services/soundEngine';
import { CardType, SubmissionType, VoteType } from '../types/game';

export const GameRoomView: React.FC = () => {
  const {
    user,
    activeRoom,
    selectCardType,
    submitChallenge,
    castVote,
    skipTurn,
    nextTurn,
    advanceToNextLevel,
    leaveRoom,
    setCurrentView
  } = useGame();

  // Submissions state
  const [textAnswer, setTextAnswer] = useState('');
  const [isPrivateAnswer, setIsPrivateAnswer] = useState(false);
  const [selectedDareTab, setSelectedDareTab] = useState<'drawing' | 'voice' | 'photo' | 'complete'>('complete');
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioTimer, setAudioTimer] = useState(0);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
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
  }, [activeRoom?.status, activeRoom?.currentTurnPlayerId, activeRoom?.currentRound]);

  if (!activeRoom) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4">
        <p className="text-slate-400 mb-4">No active room session in progress.</p>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-6 py-2.5 rounded-xl bg-purple-600 text-white font-['Orbitron'] text-xs font-bold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const isCurrentTurn = activeRoom.currentTurnPlayerId === user.id;
  const currentTurnPlayer = activeRoom.players.find(p => p.id === activeRoom.currentTurnPlayerId) || activeRoom.players[0];
  const userSkipsLeft = activeRoom.players.find(p => p.id === user.id)?.skipsRemaining ?? 2;
  const userHasVoted = Boolean(activeRoom.votes[user.id]);
  const isHost = activeRoom.hostId === user.id;

  // Voice recording handlers using MediaRecorder API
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

  // Submit Truth
  const handleTruthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textAnswer.trim() && !recordedAudioUrl) {
      alert("Please provide either a text answer or recorded audio message.");
      return;
    }
    submitChallenge(
      recordedAudioUrl ? 'voice' : 'text',
      recordedAudioUrl || textAnswer.trim(),
      isPrivateAnswer
    );
    setTextAnswer('');
    setRecordedAudioUrl(null);
  };

  // Submit Dare
  const handleDareSubmit = (type: SubmissionType, content: string = 'completed') => {
    submitChallenge(type, content, false);
    setAttachedImage(null);
    setRecordedAudioUrl(null);
  };

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 py-6 space-y-6">
      
      {/* 1. Game HUD Header with Level & Question 1 to 5 status */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/80 border border-purple-500/30 backdrop-blur-xl shadow-2xl flex flex-wrap items-center justify-between gap-4">
        
        {/* Level & Question Progress */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-pink-600 to-cyan-500 p-0.5 shadow-glow-purple">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex flex-col items-center justify-center font-['Orbitron']">
              <span className="text-[9px] text-cyan-400 font-bold leading-none">LVL</span>
              <span className="text-sm font-black text-white leading-tight">{activeRoom.selectedLevel || 1}</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black font-['Orbitron'] text-white">
                QUESTION {activeRoom.currentRound} OF 5
              </span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {activeRoom.mode}
              </span>
            </div>
            
            {/* 5-Question Progress Dots */}
            <div className="flex items-center gap-1.5 mt-1.5">
              {[1, 2, 3, 4, 5].map((q) => (
                <div
                  key={q}
                  className={`h-1.5 rounded-full transition-all ${
                    q < activeRoom.currentRound
                      ? 'w-5 bg-emerald-400'
                      : q === activeRoom.currentRound
                      ? 'w-7 bg-cyan-400 shadow-[0_0_8px_#22d3ee]'
                      : 'w-3 bg-slate-800'
                  }`}
                  title={`Question ${q} of 5`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Turn Timer Clock */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-950 border border-white/10 font-mono text-xs">
          <Clock className={`w-4 h-4 ${timeLeft <= 10 ? 'text-rose-400 animate-spin' : 'text-cyan-400'}`} />
          <span className={`font-bold ${timeLeft <= 10 ? 'text-rose-400' : 'text-white'}`}>
            00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
          </span>
        </div>

        {/* Current Turn Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <img
              src={currentTurnPlayer.avatar}
              alt={currentTurnPlayer.username}
              className="w-8 h-8 rounded-full object-cover border border-cyan-400"
            />
            <div className="text-left">
              <span className="block text-[9px] text-slate-500 font-mono uppercase">
                {isCurrentTurn ? "YOUR TURN" : "CURRENT TURN"}
              </span>
              <span className="text-xs font-bold font-['Orbitron'] text-cyan-300">
                {isCurrentTurn ? `${user.username} (You)` : currentTurnPlayer.username}
              </span>
            </div>
          </div>

          {/* Action buttons: Skip, Report, Leave, Video Toggle */}
          <div className="flex items-center gap-2 border-l border-white/10 pl-3">
            {isCurrentTurn && (
              <button
                onClick={() => skipTurn()}
                disabled={userSkipsLeft <= 0}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 border transition-all ${
                  userSkipsLeft > 0
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 hover:bg-amber-500/30'
                    : 'bg-slate-800 border-white/5 text-slate-600 cursor-not-allowed'
                }`}
                title="Use Free Turn Skip (2 skips max per game)"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Skip ({userSkipsLeft})</span>
              </button>
            )}

            <button
              onClick={() => setShowVideoDrawer(!showVideoDrawer)}
              className={`p-2 rounded-xl text-xs border transition-colors ${
                showVideoDrawer
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-800/80 border-white/10 text-slate-400 hover:text-white'
              }`}
              title="Toggle Live Video Drawer"
            >
              <Video className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsReportOpen(true)}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-white/10 transition-colors"
              title="Safety Report"
            >
              <Flag className="w-4 h-4" />
            </button>

            <button
              onClick={leaveRoom}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white border border-white/10 transition-colors"
              title="Leave Room"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating / Collapsible Video Grid Drawer */}
      {showVideoDrawer && (
        <div className="animate-fadeIn">
          <VideoGrid />
        </div>
      )}

      {/* 2. Main Stage - Dependent on activeRoom.status */}
      
      {/* PHASE A: CHOOSING (Truth or Dare Pick) */}
      {activeRoom.status === 'choosing' && (
        <div className="py-8 flex flex-col items-center text-center animate-fadeIn">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 mb-2">
            LEVEL {activeRoom.selectedLevel || 1} • QUESTION {activeRoom.currentRound} OF 5
          </span>
          <h2 className="text-xl sm:text-2xl font-black font-['Orbitron'] text-white mb-2">
            {isCurrentTurn ? "CHOOSE TRUTH OR DARE" : `WAITING FOR ${currentTurnPlayer.username.toUpperCase()}`}
          </h2>
          <p className="text-xs text-slate-400 max-w-md mb-8">
            {isCurrentTurn 
              ? "Select your challenge for this round. Questions for Truth and Dare are distinct and progressive!" 
              : `${currentTurnPlayer.username} is deciding whether to face Truth or Dare.`}
          </p>

          {/* Holographic Console Stage styled directly from video */}
          <div className="relative w-full max-w-xl p-6 sm:p-8 rounded-3xl bg-slate-950/80 border-2 border-cyan-400/40 shadow-[0_0_50px_rgba(0,245,212,0.25)] backdrop-blur-2xl">
            {/* Tech Corner Brackets */}
            <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-cyan-400 pointer-events-none" />
            <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-pink-500 pointer-events-none" />
            <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-cyan-400 pointer-events-none" />
            <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-pink-500 pointer-events-none" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full">
              
              {/* Holographic Pick TRUTH (matching cyan hoodie boy & cyan HUD button) */}
              <div
                onClick={() => {
                  if (isCurrentTurn) selectCardType('truth');
                }}
                className={`p-6 rounded-2xl border text-center flex flex-col items-center justify-between transition-all ${
                  isCurrentTurn
                    ? 'bg-gradient-to-b from-cyan-950/40 to-slate-950 border-cyan-400/60 hover:border-cyan-300 hover:scale-105 shadow-[0_0_30px_rgba(0,245,212,0.35)] cursor-pointer'
                    : 'bg-slate-950/60 border-white/10 opacity-70 cursor-not-allowed'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(0,245,212,0.4)]">
                  <HelpCircle className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-black font-['Orbitron'] text-white">
                  TRUTH
                </h3>
                <p className="text-[11px] text-cyan-300/80 mt-1 font-mono">
                  Level {activeRoom.selectedLevel} Distinct Question
                </p>
                <button
                  type="button"
                  className={`mt-5 w-full py-2.5 rounded-xl font-['Orbitron'] font-black text-xs uppercase tracking-wider ${
                    isCurrentTurn ? 'btn-truth' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {isCurrentTurn ? 'CHOOSE TRUTH' : 'TRUTH PATH'}
                </button>
              </div>

              {/* Holographic Pick DARE (matching purple biker girl & magenta HUD button) */}
              <div
                onClick={() => {
                  if (isCurrentTurn) selectCardType('dare');
                }}
                className={`p-6 rounded-2xl border text-center flex flex-col items-center justify-between transition-all ${
                  isCurrentTurn
                    ? 'bg-gradient-to-b from-pink-950/40 to-slate-950 border-pink-500/60 hover:border-pink-300 hover:scale-105 shadow-[0_0_30px_rgba(255,0,127,0.35)] cursor-pointer'
                    : 'bg-slate-950/60 border-white/10 opacity-70 cursor-not-allowed'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-pink-500/20 border border-pink-500/50 text-pink-300 flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(255,0,127,0.4)]">
                  <Flame className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-black font-['Orbitron'] text-white">
                  DARE
                </h3>
                <p className="text-[11px] text-pink-300/80 mt-1 font-mono">
                  Level {activeRoom.selectedLevel} Distinct Challenge
                </p>
                <button
                  type="button"
                  className={`mt-5 w-full py-2.5 rounded-xl font-['Orbitron'] font-black text-xs uppercase tracking-wider ${
                    isCurrentTurn ? 'btn-dare' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {isCurrentTurn ? 'CHOOSE DARE' : 'DARE PATH'}
                </button>
              </div>
            </div>

            {/* Glowing Pedestal Light Flare under holographic console */}
            <div className="w-48 h-2 mx-auto mt-4 rounded-full bg-cyan-400 blur-sm opacity-80" />
          </div>
        </div>
      )}

      {/* PHASE B: CARD REVEAL */}
      {activeRoom.status === 'card_reveal' && activeRoom.currentCard && (
        <div className="py-6 flex flex-col items-center text-center animate-fadeIn">
          
          <div className="relative w-full max-w-lg p-8 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-purple-500/40 shadow-glow-neon flex flex-col justify-between min-h-[380px] overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-6">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1.5">
                  {activeRoom.currentCard.type === 'truth' ? <HelpCircle className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
                  <span>{activeRoom.currentCard.type.toUpperCase()}: {activeRoom.currentCard.category}</span>
                </span>
                
                <span className="text-xs font-mono text-cyan-400 font-bold">
                  +{activeRoom.currentCard.xpReward} XP
                </span>
              </div>

              {/* Challenge Description */}
              <p className="text-lg sm:text-xl font-bold text-white font-['Plus_Jakarta_Sans'] leading-relaxed my-4">
                "{activeRoom.currentCard.description}"
              </p>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-col gap-3">
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>Difficulty: <strong className="text-amber-400">{activeRoom.currentCard.difficulty}</strong></span>
                <span>Question {activeRoom.currentRound} of 5</span>
              </div>

              {isCurrentTurn ? (
                <button
                  onClick={() => {
                    sound.playClick();
                    activeRoom.status = 'submission';
                    setCurrentView('game_room');
                  }}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold font-['Orbitron'] text-xs tracking-wider shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <span>SUBMIT ANSWER / PROOF</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="p-3 rounded-2xl bg-slate-950 text-xs text-purple-300 font-mono">
                  Watching {currentTurnPlayer.username} prepare their response...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PHASE C: DEDICATED CHALLENGE SUBMISSION SYSTEM */}
      {activeRoom.status === 'submission' && activeRoom.currentCard && (
        <div className="py-4 flex flex-col items-center animate-fadeIn w-full max-w-2xl mx-auto">
          
          <div className="w-full p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-cyan-500/40 backdrop-blur-2xl shadow-2xl space-y-6">
            
            {/* Target Card Question Banner */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10">
              <span className="text-[10px] text-cyan-400 font-mono uppercase font-bold tracking-wider block mb-1">
                Level {activeRoom.selectedLevel} • Question {activeRoom.currentRound}/5 ({activeRoom.currentCard.type.toUpperCase()})
              </span>
              <p className="text-sm font-semibold text-white">
                "{activeRoom.currentCard.description}"
              </p>
            </div>

            {/* TRUTH SUBMISSION */}
            {activeRoom.currentCard.type === 'truth' ? (
              <form onSubmit={handleTruthSubmit} className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Your Answer
                    </label>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {textAnswer.length} chars
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder="Type your authentic answer here..."
                    className="w-full p-4 rounded-2xl bg-slate-950 border border-white/10 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
                  />
                </div>

                {/* Optional Voice Answer */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                      <Mic className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-white font-['Orbitron']">
                        Voice Revelation
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {isRecordingAudio ? `Recording: 00:${audioTimer < 10 ? '0' : ''}${audioTimer}` : recordedAudioUrl ? 'Audio memo captured' : 'Optional voice recording'}
                      </span>
                    </div>
                  </div>

                  {isRecordingAudio ? (
                    <button
                      type="button"
                      onClick={stopVoiceRecording}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold animate-pulse"
                    >
                      Stop Recording
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startVoiceRecording}
                      className="px-3 py-1.5 rounded-xl bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-bold hover:bg-purple-600/40"
                    >
                      {recordedAudioUrl ? 'Re-record Audio' : 'Record Audio'}
                    </button>
                  )}
                </div>

                {/* Privacy Toggle */}
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {isPrivateAnswer ? <Lock className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4 text-cyan-400" />}
                    <div>
                      <span className="block text-xs font-bold text-white">
                        {isPrivateAnswer ? 'Private Answer' : 'Broadcast to Room'}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {isPrivateAnswer ? 'Only host confirms completion.' : 'Answer displayed on results board.'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setIsPrivateAnswer(!isPrivateAnswer);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-colors ${
                      isPrivateAnswer ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    }`}
                  >
                    {isPrivateAnswer ? 'Private' : 'Public'}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold font-['Orbitron'] text-xs tracking-wider uppercase shadow-glow-neon active:scale-95 transition-all"
                >
                  SUBMIT TRUTH ANSWER & START VOTING
                </button>
              </form>
            ) : (
              /* DARE SUBMISSION */
              <div className="space-y-4">
                <div className="grid grid-cols-4 p-1 rounded-2xl bg-slate-950 border border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedDareTab('complete')}
                    className={`py-2 rounded-xl font-mono transition-colors ${
                      selectedDareTab === 'complete' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400'
                    }`}
                  >
                    Live / Done
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDareTab('drawing')}
                    className={`py-2 rounded-xl font-mono transition-colors ${
                      selectedDareTab === 'drawing' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400'
                    }`}
                  >
                    Draw Neon
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDareTab('photo')}
                    className={`py-2 rounded-xl font-mono transition-colors ${
                      selectedDareTab === 'photo' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400'
                    }`}
                  >
                    Upload Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDareTab('voice')}
                    className={`py-2 rounded-xl font-mono transition-colors ${
                      selectedDareTab === 'voice' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400'
                    }`}
                  >
                    Record Audio
                  </button>
                </div>

                {selectedDareTab === 'complete' && (
                  <div className="p-6 rounded-2xl bg-slate-950/60 border border-white/10 text-center space-y-3">
                    <p className="text-xs text-slate-300">
                      Performed live on camera or in front of your friends?
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDareSubmit('completion', 'Completed Live on Video / In Room')}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black font-['Orbitron'] text-xs shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                    >
                      MARK AS COMPLETED LIVE
                    </button>
                  </div>
                )}

                {selectedDareTab === 'drawing' && (
                  <div>
                    <DrawingCanvas
                      onSaveDrawing={(dataUrl) => {
                        handleDareSubmit('drawing', dataUrl);
                      }}
                    />
                  </div>
                )}

                {selectedDareTab === 'photo' && (
                  <div className="p-6 rounded-2xl bg-slate-950/60 border border-white/10 text-center space-y-3">
                    <p className="text-xs text-slate-300">
                      Upload photographic proof or snap a selfie for your squad:
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = () => {
                            setAttachedImage(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-500"
                    />

                    {attachedImage && (
                      <div className="mt-4">
                        <img
                          src={attachedImage}
                          alt="Proof preview"
                          className="max-h-48 mx-auto rounded-xl border border-cyan-400"
                        />
                        <button
                          type="button"
                          onClick={() => handleDareSubmit('photo', attachedImage)}
                          className="mt-3 px-6 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold font-['Orbitron'] text-xs"
                        >
                          SUBMIT PHOTO PROOF
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {selectedDareTab === 'voice' && (
                  <div className="p-6 rounded-2xl bg-slate-950/60 border border-white/10 text-center space-y-3">
                    <p className="text-xs text-slate-300">
                      Record vocal impression or challenge performance:
                    </p>
                    {isRecordingAudio ? (
                      <button
                        type="button"
                        onClick={stopVoiceRecording}
                        className="px-6 py-3 rounded-2xl bg-rose-600 text-white font-bold text-xs font-['Orbitron'] animate-pulse"
                      >
                        STOP RECORDING (00:{audioTimer < 10 ? '0' : ''}${audioTimer})
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={startVoiceRecording}
                        className="px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs font-['Orbitron']"
                      >
                        {recordedAudioUrl ? 'RE-RECORD AUDIO' : 'START RECORDING'}
                      </button>
                    )}

                    {recordedAudioUrl && (
                      <div className="mt-4">
                        <audio src={recordedAudioUrl} controls className="mx-auto" />
                        <button
                          type="button"
                          onClick={() => handleDareSubmit('voice', recordedAudioUrl)}
                          className="mt-3 px-6 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold font-['Orbitron'] text-xs"
                        >
                          SUBMIT AUDIO RECORDING
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PHASE D: PLAYER VOTING */}
      {activeRoom.status === 'voting' && activeRoom.activeSubmission && (
        <div className="py-6 flex flex-col items-center text-center animate-fadeIn w-full max-w-xl mx-auto">
          
          <div className="w-full p-8 rounded-3xl bg-slate-900/90 border border-purple-500/40 backdrop-blur-2xl shadow-2xl space-y-6">
            
            <div>
              <span className="px-3 py-1 rounded-full text-[10px] font-mono uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                SQUAD VERIFICATION • QUESTION {activeRoom.currentRound}/5
              </span>
              <h2 className="text-xl font-black font-['Orbitron'] text-white mt-2">
                VOTE ON {currentTurnPlayer.username.toUpperCase()}'S COMPLETION
              </h2>
            </div>

            {/* Submission Preview */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 text-left">
              <span className="block text-[10px] text-slate-400 font-mono uppercase mb-1">
                Challenge: "{activeRoom.currentCard?.description}"
              </span>

              {activeRoom.activeSubmission.isPrivate ? (
                <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/20 flex items-center gap-2 text-amber-300 text-xs">
                  <Lock className="w-4 h-4" />
                  <span>The player chose to keep this truth answer private. Verify on honour system.</span>
                </div>
              ) : activeRoom.activeSubmission.type === 'drawing' ? (
                <div className="text-center">
                  <img
                    src={activeRoom.activeSubmission.content}
                    alt="Drawing proof"
                    className="max-h-60 mx-auto rounded-xl border border-cyan-400"
                  />
                  <span className="text-[10px] text-cyan-300 font-mono mt-1 block">Neon Sketch Proof</span>
                </div>
              ) : activeRoom.activeSubmission.type === 'voice' ? (
                <div className="text-center py-2">
                  <audio src={activeRoom.activeSubmission.content} controls className="mx-auto" />
                </div>
              ) : activeRoom.activeSubmission.type === 'photo' ? (
                <div className="text-center">
                  <img
                    src={activeRoom.activeSubmission.content}
                    alt="Photo proof"
                    className="max-h-60 mx-auto rounded-xl border border-pink-400"
                  />
                </div>
              ) : (
                <p className="text-sm font-medium text-white italic p-2 bg-slate-900 rounded-xl">
                  "{activeRoom.activeSubmission.content}"
                </p>
              )}
            </div>

            {/* Voting Options: Pass, Epic, Fail */}
            {!isCurrentTurn ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-400 font-mono">
                  {userHasVoted ? `You voted: ${activeRoom.votes[user.id]?.toUpperCase()}` : 'Cast your verdict:'}
                </p>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => castVote('pass')}
                    disabled={userHasVoted}
                    className={`py-3 rounded-2xl font-bold font-['Orbitron'] text-xs flex flex-col items-center gap-1 transition-all ${
                      activeRoom.votes[user.id] === 'pass'
                        ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-300'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                    }`}
                  >
                    <Check className="w-5 h-5" />
                    <span>PASS</span>
                  </button>

                  <button
                    onClick={() => castVote('epic')}
                    disabled={userHasVoted}
                    className={`py-3 rounded-2xl font-bold font-['Orbitron'] text-xs flex flex-col items-center gap-1 transition-all ${
                      activeRoom.votes[user.id] === 'epic'
                        ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                    }`}
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>EPIC! (+Bonus)</span>
                  </button>

                  <button
                    onClick={() => castVote('fail')}
                    disabled={userHasVoted}
                    className={`py-3 rounded-2xl font-bold font-['Orbitron'] text-xs flex flex-col items-center gap-1 transition-all ${
                      activeRoom.votes[user.id] === 'fail'
                        ? 'bg-rose-500 text-white ring-2 ring-rose-300'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                    }`}
                  >
                    <X className="w-5 h-5" />
                    <span>FAIL</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-950 text-xs text-purple-300 font-mono">
                Lobby members are casting votes on your challenge submission...
              </div>
            )}
          </div>
        </div>
      )}

      {/* PHASE E: QUESTION RESULTS */}
      {activeRoom.status === 'results' && (
        <div className="py-6 flex flex-col items-center text-center animate-fadeIn w-full max-w-lg mx-auto">
          <div className="w-full p-8 rounded-3xl bg-gradient-to-b from-purple-950/80 to-slate-900 border border-purple-500/40 backdrop-blur-2xl shadow-2xl space-y-6">
            
            <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-400/20 text-amber-400 flex items-center justify-center border border-amber-400/40 shadow-glow-neon">
              <Award className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs text-cyan-400 font-mono uppercase font-bold">
                QUESTION {activeRoom.currentRound} OF 5 RESOLVED
              </span>
              <h2 className="text-2xl font-black font-['Orbitron'] text-white mt-1">
                ROUND COMPLETE!
              </h2>
            </div>

            {/* Scoreboard summary */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 text-left space-y-2">
              <span className="text-[10px] text-slate-400 uppercase font-mono">Match Standings:</span>
              {activeRoom.players.map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between text-xs py-1 border-b border-white/5">
                  <span className="font-semibold text-white flex items-center gap-2">
                    <span className="text-slate-500 font-mono">#{idx + 1}</span> {p.username}
                  </span>
                  <span className="font-mono text-cyan-400 font-bold">{p.score} pts</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => nextTurn()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-black font-['Orbitron'] text-xs tracking-wider uppercase shadow-glow-neon flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <span>{activeRoom.currentRound >= 5 ? 'COMPLETE LEVEL & VIEW VICTORY' : `NEXT QUESTION (${activeRoom.currentRound + 1}/5)`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* PHASE F: LEVEL COMPLETED! (User requested celebration and level advancement) */}
      {activeRoom.status === 'level_completed' && (
        <div className="py-8 flex flex-col items-center text-center animate-fadeIn w-full max-w-lg mx-auto">
          <div className="w-full p-8 rounded-3xl bg-gradient-to-b from-purple-950 via-slate-900 to-slate-950 border-2 border-cyan-400 shadow-[0_0_50px_rgba(6,182,212,0.4)] space-y-6">
            
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-cyan-400 to-purple-500 text-slate-950 flex items-center justify-center shadow-glow-neon animate-bounce">
              <Crown className="w-10 h-10 fill-slate-950" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold uppercase mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>5 / 5 QUESTIONS COMPLETED</span>
              </div>
              <h2 className="text-3xl font-black font-['Orbitron'] text-white">
                LEVEL {activeRoom.selectedLevel || 1} CONQUERED!
              </h2>
              <p className="text-xs text-purple-300 mt-1 font-mono">
                Level rewards credited: +{activeRoom.selectedLevel * 20} Coins & +150 XP!
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 text-left space-y-2">
              <span className="text-[10px] text-slate-400 uppercase font-mono">Final Squad Scores:</span>
              {activeRoom.players.map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between text-xs py-1 border-b border-white/5">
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
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black font-['Orbitron'] text-xs tracking-wider uppercase shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>ADVANCE TO LEVEL {(activeRoom.selectedLevel || 1) + 1}</span>
                </button>
              ) : (
                <p className="text-xs text-purple-300 font-mono">
                  Waiting for host to advance to Level {(activeRoom.selectedLevel || 1) + 1}...
                </p>
              )}

              <button
                onClick={leaveRoom}
                className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold font-['Orbitron'] text-xs tracking-wider transition-colors"
              >
                RETURN TO DASHBOARD
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHASE G: MATCH ENDED */}
      {activeRoom.status === 'ended' && (
        <div className="py-8 flex flex-col items-center text-center animate-fadeIn w-full max-w-lg mx-auto">
          <div className="w-full p-8 rounded-3xl bg-slate-900 border border-white/10 text-center space-y-4">
            <h2 className="text-2xl font-bold font-['Orbitron'] text-white">Match Concluded</h2>
            <button
              onClick={leaveRoom}
              className="w-full py-3 rounded-xl bg-purple-600 text-white font-['Orbitron'] text-xs font-bold"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportOpen}
        reportedUser={{ id: currentTurnPlayer.id, name: currentTurnPlayer.username }}
        cardContent={activeRoom.currentCard?.description}
        onClose={() => setIsReportOpen(false)}
      />
    </div>
  );
};
