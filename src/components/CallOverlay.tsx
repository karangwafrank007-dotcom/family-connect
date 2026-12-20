import React, { useEffect, useRef, useState } from 'react';
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  SwitchCamera,
} from 'lucide-react';
import { CallSession, Language } from '../types';
import { formatDuration, t } from '../lib/i18n';
import { Avatar } from './Avatar';

interface CallOverlayProps {
  mode: 'incoming' | 'active';
  call: CallSession;
  currentUid: string;
  lang: Language;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  callStatusText?: string;
  muted: boolean;
  cameraOff: boolean;
  speakerOn: boolean;
  demoNotice?: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onHangup: () => void;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onToggleSpeaker: () => void;
  onFlipCamera: () => void;
}

export const CallOverlay: React.FC<CallOverlayProps> = ({
  mode,
  call,
  currentUid,
  lang,
  localStream,
  remoteStream,
  callStatusText,
  muted,
  cameraOff,
  speakerOn,
  demoNotice = false,
  onAccept,
  onDecline,
  onHangup,
  onToggleMute,
  onToggleCamera,
  onToggleSpeaker,
  onFlipCamera,
}) => {
  const tr = t(lang);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  const isCaller = call.callerId === currentUid;
  const peerName = isCaller ? call.calleeName : call.callerName;
  const peerColor = isCaller ? call.calleeAvatarColor : call.callerAvatarColor;
  const isVideo = call.type === 'video';

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, mode]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
      remoteAudioRef.current.volume = speakerOn ? 1 : 0.45;
    }
  }, [remoteStream, speakerOn, mode]);

  useEffect(() => {
    if (mode !== 'active' || call.status !== 'accepted') {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [mode, call.status]);

  // Incoming ringing popup
  if (mode === 'incoming') {
    return (
      <div className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-xl flex flex-col items-center justify-between p-8 text-white animate-fade-in safe-top safe-bottom">
        <div className="text-center mt-8 space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            {isVideo ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
            {isVideo ? tr.incomingVideoCall : tr.incomingVoiceCall}
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight mt-3">{call.callerName}</h2>
          <p className="text-sm text-slate-300 animate-pulse">{tr.ringing}</p>
        </div>

        <div className="relative flex items-center justify-center my-6">
          <span className="absolute w-40 h-40 rounded-full bg-emerald-500/25 animate-pulse-ring" />
          <span className="absolute w-52 h-52 rounded-full bg-emerald-500/15 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
          <Avatar name={call.callerName} color={call.callerAvatarColor} size="xl" />
        </div>

        <div className="flex items-center justify-center gap-12 mb-8">
          <button
            type="button"
            onClick={onDecline}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-16 h-16 rounded-full bg-rose-600 group-hover:bg-rose-500 flex items-center justify-center shadow-xl shadow-rose-900/40 transition active:scale-95">
              <PhoneOff className="w-7 h-7 text-white" />
            </div>
            <span className="text-sm font-bold text-rose-200">{tr.declineCall}</span>
          </button>

          <button
            type="button"
            onClick={onAccept}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-500 group-hover:bg-emerald-400 flex items-center justify-center shadow-xl shadow-emerald-900/40 transition active:scale-95 animate-bounce">
              {isVideo ? <Video className="w-7 h-7 text-white" /> : <Phone className="w-7 h-7 text-white" />}
            </div>
            <span className="text-sm font-bold text-emerald-200">{tr.acceptCall}</span>
          </button>
        </div>
      </div>
    );
  }

  // Active call screen
  const statusDisplay =
    call.status === 'accepted'
      ? formatDuration(elapsedSec)
      : callStatusText || (isCaller ? tr.calling : tr.connecting);

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950 text-white flex flex-col animate-fade-in">
      {/* Hidden audio element for voice-only remote audio */}
      {!isVideo && <audio ref={remoteAudioRef} autoPlay playsInline />}

      {/* Video canvas or Voice backdrop */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-emerald-950/60">
        {isVideo ? (
          <>
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            {(!remoteStream || remoteStream.getVideoTracks().length === 0) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-900/80">
                <Avatar name={peerName} color={peerColor} size="xl" />
                <h2 className="text-2xl font-extrabold">{peerName}</h2>
                <p className="text-sm text-emerald-300 font-semibold">{statusDisplay}</p>
              </div>
            )}

            {/* Local PiP preview */}
            <div className="absolute top-20 right-4 w-28 h-40 rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl bg-slate-800">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover scale-x-[-1] ${cameraOff ? 'opacity-0' : 'opacity-100'}`}
              />
              {cameraOff && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                  <VideoOff className="w-6 h-6 text-slate-400" />
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 px-6 text-center">
            <div className="relative flex items-center justify-center">
              <span className="absolute w-36 h-36 rounded-full bg-emerald-500/20 animate-pulse-ring" />
              <Avatar name={peerName} color={peerColor} size="xl" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight">{peerName}</h2>
            <p className="text-base text-emerald-300 font-semibold">{statusDisplay}</p>
            {demoNotice && (
              <div className="max-w-xs mt-2 px-4 py-2.5 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs">
                {tr.demoCallNote}
              </div>
            )}
          </div>
        )}

        {/* Top bar during call */}
        <div className="absolute top-0 inset-x-0 safe-top px-5 py-4 flex items-center justify-between bg-gradient-to-b from-slate-950/70 to-transparent">
          <div>
            <div className="font-bold text-base leading-tight">{peerName}</div>
            <div className="text-xs text-emerald-300 font-semibold">{statusDisplay}</div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md">
            E2EE WebRTC
          </span>
        </div>
      </div>

      {/* Bottom control bar */}
      <div className="safe-bottom px-6 py-6 bg-slate-900/95 backdrop-blur-lg border-t border-white/10 flex items-center justify-center gap-4 sm:gap-6">
        <button
          type="button"
          onClick={onToggleMute}
          className={`flex flex-col items-center gap-1.5 ${muted ? 'text-rose-400' : 'text-white'}`}
        >
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center transition ${
              muted ? 'bg-white text-slate-900' : 'bg-white/15 hover:bg-white/25'
            }`}
          >
            {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </div>
          <span className="text-[11px] font-medium">{muted ? tr.unmute : tr.mute}</span>
        </button>

        <button
          type="button"
          onClick={onToggleSpeaker}
          className="flex flex-col items-center gap-1.5 text-white"
        >
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center transition ${
              speakerOn ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/40' : 'bg-white/15 hover:bg-white/25'
            }`}
          >
            {speakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </div>
          <span className="text-[11px] font-medium">{speakerOn ? tr.speaker : tr.earpiece}</span>
        </button>

        {isVideo && (
          <>
            <button
              type="button"
              onClick={onToggleCamera}
              className="flex flex-col items-center gap-1.5 text-white"
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center transition ${
                  cameraOff ? 'bg-white text-slate-900' : 'bg-white/15 hover:bg-white/25'
                }`}
              >
                {cameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
              </div>
              <span className="text-[11px] font-medium">{cameraOff ? tr.cameraOff : tr.cameraOn}</span>
            </button>

            <button
              type="button"
              onClick={onFlipCamera}
              className="flex flex-col items-center gap-1.5 text-white"
            >
              <div className="w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition">
                <SwitchCamera className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium">{tr.flipCamera}</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onHangup}
          className="flex flex-col items-center gap-1.5 text-rose-300"
        >
          <div className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 flex items-center justify-center shadow-lg shadow-rose-900/40 transition active:scale-95">
            <PhoneOff className="w-6 h-6 text-white" />
          </div>
          <span className="text-[11px] font-bold">{tr.endCall}</span>
        </button>
      </div>
    </div>
  );
};
