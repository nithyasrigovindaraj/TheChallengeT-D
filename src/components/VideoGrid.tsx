import React, { useRef, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, Volume2, VolumeX, Headphones, Signal } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { VideoParticipant } from '../services/livekit';
import { sound } from '../services/soundEngine';

interface VideoTileProps {
  participant: VideoParticipant;
}

const VideoTile: React.FC<VideoTileProps> = ({ participant }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && participant.videoStream && participant.hasVideo) {
      videoRef.current.srcObject = participant.videoStream;
    } else if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [participant.videoStream, participant.hasVideo]);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-slate-900/90 border aspect-video flex items-center justify-center transition-all ${
        participant.isSpeaking
          ? 'border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.6)] ring-2 ring-cyan-400'
          : 'border-white/10 hover:border-purple-500/40'
      }`}
    >
      {/* Video Element or Avatar Fallback */}
      {participant.hasVideo && participant.videoStream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={participant.isLocal} // Avoid local echo
          className="w-full h-full object-cover mirror"
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-4">
          <div className="relative">
            <img
              src={participant.avatar}
              alt={participant.name}
              className="w-14 h-14 rounded-full object-cover border-2 border-purple-500/50 shadow-lg"
            />
            {participant.hasAudio && (
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-900" />
            )}
          </div>
          <span className="text-xs font-semibold text-slate-300 mt-2 truncate max-w-[120px]">
            {participant.name}
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            {participant.hasAudio ? 'Audio Only' : 'Muted'}
          </span>
        </div>
      )}

      {/* Participant Info Overlay */}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] pointer-events-none bg-slate-950/60 backdrop-blur px-2 py-1 rounded-lg">
        <span className="text-white font-medium truncate max-w-[90px]">
          {participant.name}
        </span>
        <div className="flex items-center gap-1.5 text-slate-300">
          {participant.hasAudio ? (
            <Mic className="w-3 h-3 text-emerald-400" />
          ) : (
            <MicOff className="w-3 h-3 text-rose-400" />
          )}
          {participant.hasVideo ? (
            <Video className="w-3 h-3 text-cyan-400" />
          ) : (
            <VideoOff className="w-3 h-3 text-slate-500" />
          )}
        </div>
      </div>

      {/* Connection Indicator */}
      <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 text-[9px] text-emerald-400 font-mono">
        <Signal className="w-2.5 h-2.5" />
        <span>HD</span>
      </div>
    </div>
  );
};

export const VideoGrid: React.FC = () => {
  const {
    participants,
    isCameraOn,
    isMicOn,
    isAudioOnly,
    isSpeakerMuted,
    toggleCamera,
    toggleMic,
    toggleAudioOnly,
    toggleSpeaker,
  } = useGame();

  return (
    <div className="w-full flex flex-col gap-3 p-4 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 shadow-2xl">
      {/* Bar Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <h4 className="text-xs font-black text-white font-['Orbitron'] uppercase tracking-wider">
            LIVEKIT CYBER CALL ({participants.length || 1} Connected)
          </h4>
        </div>

        {/* Video Control Pills */}
        <div className="flex items-center gap-2">
          {/* Mic */}
          <button
            onClick={() => {
              sound.playClick();
              toggleMic();
            }}
            className={`p-2 rounded-xl text-xs flex items-center gap-1.5 transition-all ${
              isMicOn
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}
            title={isMicOn ? 'Mute Microphone' : 'Unmute Microphone'}
          >
            {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            <span className="hidden sm:inline font-mono">{isMicOn ? 'Mic On' : 'Muted'}</span>
          </button>

          {/* Camera */}
          <button
            onClick={() => {
              sound.playClick();
              toggleCamera();
            }}
            className={`p-2 rounded-xl text-xs flex items-center gap-1.5 transition-all ${
              isCameraOn
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                : 'bg-slate-800 text-slate-400 border border-white/10 hover:text-white'
            }`}
            title={isCameraOn ? 'Turn Off Camera' : 'Turn On Camera'}
          >
            {isCameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            <span className="hidden sm:inline font-mono">{isCameraOn ? 'Cam On' : 'Cam Off'}</span>
          </button>

          {/* Audio-only Mode */}
          <button
            onClick={() => {
              sound.playClick();
              toggleAudioOnly();
            }}
            className={`p-2 rounded-xl text-xs flex items-center gap-1.5 transition-all ${
              isAudioOnly
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'bg-slate-800 text-slate-400 border border-white/10 hover:text-white'
            }`}
            title="Toggle Audio-Only Mode"
          >
            <Headphones className="w-4 h-4" />
            <span className="hidden sm:inline font-mono">Audio Only</span>
          </button>

          {/* Speaker Mute */}
          <button
            onClick={() => {
              sound.playClick();
              toggleSpeaker();
            }}
            className={`p-2 rounded-xl text-xs flex items-center gap-1.5 transition-all ${
              isSpeakerMuted
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'bg-slate-800 text-slate-400 border border-white/10 hover:text-white'
            }`}
            title={isSpeakerMuted ? 'Unmute Room Audio' : 'Mute Room Audio'}
          >
            {isSpeakerMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Grid of Participants */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {participants.length > 0 ? (
          participants.map((p) => <VideoTile key={p.id} participant={p} />)
        ) : (
          <div className="col-span-full py-8 text-center text-xs text-slate-500">
            No active video participants. Enable your camera or invite friends to connect.
          </div>
        )}
      </div>
    </div>
  );
};

