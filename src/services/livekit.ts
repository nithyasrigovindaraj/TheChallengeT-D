import { Room, RoomEvent, createLocalTracks, LocalTrack, RemoteParticipant } from 'livekit-client';

export interface VideoParticipant {
  id: string;
  name: string;
  avatar: string;
  isLocal: boolean;
  isSpeaking: boolean;
  hasAudio: boolean;
  hasVideo: boolean;
  videoStream?: MediaStream | null;
}

export type VideoStateChangeCallback = (participants: VideoParticipant[]) => void;

class LiveKitVideoService {
  private room: Room | null = null;
  private localStream: MediaStream | null = null;
  private isCameraOn: boolean = false;
  private isMicOn: boolean = false;
  private isAudioOnly: boolean = false;
  private isSpeakerMuted: boolean = false;
  private onStateChange: VideoStateChangeCallback | null = null;
  private participants: Map<string, VideoParticipant> = new Map();
  private localUser: { id: string; name: string; avatar: string } = {
    id: 'local_user',
    name: 'You',
    avatar: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop&q=80'
  };

  public init(user: { id: string; name: string; avatar: string }, onChange: VideoStateChangeCallback) {
    this.localUser = user;
    this.onStateChange = onChange;
    this.updateLocalParticipant();
  }

  public async connectToLiveKit(url: string, token: string): Promise<boolean> {
    try {
      this.room = new Room();

      this.room.on(RoomEvent.Connected, () => {
        console.log('Connected to LiveKit room');
      });

      this.room.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
        this.addRemoteParticipant(participant);
      });

      this.room.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
        this.participants.delete(participant.identity);
        this.emitState();
      });

      await this.room.connect(url, token);
      return true;
    } catch (err) {
      console.warn('LiveKit cloud connection failed, operating in local media mode:', err);
      return false;
    }
  }

  // Fallback & local device media controls
  public async toggleCamera(): Promise<boolean> {
    if (this.isCameraOn) {
      this.stopVideoTrack();
      this.isCameraOn = false;
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
          audio: this.isMicOn
        });

        if (this.localStream) {
          // keep audio if present
          const audioTracks = this.localStream.getAudioTracks();
          audioTracks.forEach(t => stream.addTrack(t));
          this.localStream.getVideoTracks().forEach(t => t.stop());
        }
        this.localStream = stream;
        this.isCameraOn = true;
      } catch (err) {
        console.warn('Could not access camera:', err);
        this.isCameraOn = false;
        alert('Camera access was blocked or is unavailable. Check browser permissions.');
      }
    }
    this.updateLocalParticipant();
    return this.isCameraOn;
  }

  public async toggleMic(): Promise<boolean> {
    if (this.isMicOn) {
      this.stopAudioTrack();
      this.isMicOn = false;
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false
        });

        if (!this.localStream) {
          this.localStream = new MediaStream();
        }
        stream.getAudioTracks().forEach(t => this.localStream?.addTrack(t));
        this.isMicOn = true;
      } catch (err) {
        console.warn('Could not access microphone:', err);
        this.isMicOn = false;
        alert('Microphone access was blocked or is unavailable. Check browser permissions.');
      }
    }
    this.updateLocalParticipant();
    return this.isMicOn;
  }

  public toggleAudioOnly() {
    this.isAudioOnly = !this.isAudioOnly;
    if (this.isAudioOnly && this.isCameraOn) {
      this.stopVideoTrack();
      this.isCameraOn = false;
    }
    this.updateLocalParticipant();
    return this.isAudioOnly;
  }

  public toggleSpeaker() {
    this.isSpeakerMuted = !this.isSpeakerMuted;
    this.emitState();
    return this.isSpeakerMuted;
  }

  public getSpeakerMuted() {
    return this.isSpeakerMuted;
  }

  public getCameraStatus() {
    return this.isCameraOn;
  }

  public getMicStatus() {
    return this.isMicOn;
  }

  public getAudioOnlyStatus() {
    return this.isAudioOnly;
  }

  public getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  private stopVideoTrack() {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach(track => track.stop());
    }
  }

  private stopAudioTrack() {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => track.stop());
    }
  }

  public leave() {
    this.stopVideoTrack();
    this.stopAudioTrack();
    if (this.room) {
      this.room.disconnect();
      this.room = null;
    }
    this.participants.clear();
    this.isCameraOn = false;
    this.isMicOn = false;
    this.localStream = null;
    this.emitState();
  }

  private updateLocalParticipant() {
    const localPart: VideoParticipant = {
      id: this.localUser.id,
      name: `${this.localUser.name} (You)`,
      avatar: this.localUser.avatar,
      isLocal: true,
      isSpeaking: false,
      hasAudio: this.isMicOn,
      hasVideo: this.isCameraOn && !this.isAudioOnly,
      videoStream: this.localStream
    };
    this.participants.set(this.localUser.id, localPart);
    this.emitState();
  }

  private addRemoteParticipant(participant: RemoteParticipant) {
    const remotePart: VideoParticipant = {
      id: participant.identity,
      name: participant.name || participant.identity,
      avatar: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80',
      isLocal: false,
      isSpeaking: participant.isSpeaking,
      hasAudio: participant.isMicrophoneEnabled,
      hasVideo: participant.isCameraEnabled,
    };
    this.participants.set(participant.identity, remotePart);
    this.emitState();
  }

  private emitState() {
    if (this.onStateChange) {
      this.onStateChange(Array.from(this.participants.values()));
    }
  }
}

export const livekitService = new LiveKitVideoService();

