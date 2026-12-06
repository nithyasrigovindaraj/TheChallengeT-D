import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Send, MessageSquare, Smile } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

const REACTION_EMOJIS = ['😂', '🔥', '😱', '💀', '👏', '❤️', '🤔', '💯'];

interface RoomCommsPanelProps {
  showEmojiBar?: boolean;
  compact?: boolean;
}

export const RoomCommsPanel: React.FC<RoomCommsPanelProps> = ({
  showEmojiBar = true,
  compact = false
}) => {
  const { user, activeRoom, sendRoomMessage, sendEmojiReaction } = useGame();
  const [textInput, setTextInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [micError, setMicError] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const messages = activeRoom?.messages || [];
  const recentReactions = (activeRoom?.reactions || []).slice(-8);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  if (!activeRoom) return null;

  const isActivePlayer =
    user.id === activeRoom.giverPlayerId || user.id === activeRoom.targetPlayerId;

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    sound.playClick();
    sendRoomMessage('text', textInput.trim());
    setTextInput('');
  };

  const startRecording = async () => {
    setMicError('');
    sound.playClick();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      let seconds = 0;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        stream.getTracks().forEach(t => t.stop());
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result as string;
          if (dataUrl) {
            sound.playSuccess();
            sendRoomMessage('voice', dataUrl, Math.max(1, seconds));
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      recorderRef.current = recorder;
      setIsRecording(true);
      setRecordSec(0);
      timerRef.current = setInterval(() => {
        seconds += 1;
        setRecordSec(seconds);
        if (seconds >= 15) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setMicError('Mic blocked or unavailable.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  return (
    <div className={`mc-panel-dark border border-[#444] ${compact ? 'p-2.5 sm:p-3' : 'p-3.5 sm:p-4'} space-y-3 font-pixel`}>
      {/* 1. Live Emoji Reaction Strip for Spectators / Room Members */}
      {showEmojiBar && (
        <div className="space-y-2 pb-2 border-b border-[#333]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-mc text-yellow-300 flex items-center gap-1.5">
              <Smile className="w-3.5 h-3.5 text-pink-400" />
              <span>{isActivePlayer ? 'SQUAD REACTIONS' : 'REACT LIVE'}</span>
            </span>

            <div className="flex flex-wrap items-center gap-1">
              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    sendEmojiReaction(emoji);
                  }}
                  className="px-2 py-1 bg-[#222] hover:bg-[#333] border border-[#444] text-sm sm:text-base active:scale-125 transition-transform"
                  title={`React ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {recentReactions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {recentReactions.map((r) => (
                <span
                  key={r.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-black/70 border border-purple-500/40 text-[10px] text-white animate-fadeIn"
                >
                  <span>{r.emoji}</span>
                  <span className="text-slate-300 truncate max-w-[75px]">{r.senderName}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Room Voice & Text Chat (Available to ALL Members) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mc text-emerald-400 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>ROOM VOICE & CHAT ({messages.length})</span>
          </span>
          {micError && <span className="text-[10px] text-rose-400">{micError}</span>}
        </div>

        {/* Message List */}
        {messages.length > 0 && (
          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className="p-2 bg-black/60 border border-[#333] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={m.senderAvatar}
                    alt={m.senderName}
                    className="w-5 h-5 object-cover border border-[#555] shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/socrates/socrates_minecraft.png';
                    }}
                  />
                  <span className="font-mc text-[9px] text-yellow-300 shrink-0">{m.senderName}:</span>
                  {m.type === 'text' ? (
                    <span className="text-slate-200 break-words">{m.content}</span>
                  ) : (
                    <span className="text-cyan-300 text-[10px]">Voice ({m.durationSec || 1}s)</span>
                  )}
                </div>
                {m.type === 'voice' && (
                  <audio src={m.content} controls className="h-7 max-w-full sm:w-52 shrink-0" />
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Controls: Record Voice + Text Input */}
        <form onSubmit={handleSendText} className="flex items-center gap-1.5">
          {isRecording ? (
            <button
              type="button"
              onClick={stopRecording}
              className="mc-btn-redstone px-2.5 py-2 text-[10px] flex items-center gap-1 shrink-0 animate-pulse"
              title="Stop & Send Voice Note"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{recordSec}s</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startRecording}
              className="mc-btn-emerald px-2.5 py-2 text-[10px] flex items-center gap-1 shrink-0"
              title="Send Voice Message to Room"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Voice</span>
            </button>
          )}

          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Message room..."
            maxLength={140}
            className="flex-1 min-w-0 px-2.5 py-2 bg-[#111] border border-[#444] text-white text-xs focus:outline-none focus:border-cyan-400"
          />

          <button
            type="submit"
            disabled={!textInput.trim()}
            className="mc-btn-diamond px-3 py-2 text-[10px] flex items-center gap-1 shrink-0 disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

