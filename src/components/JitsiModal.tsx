import React from 'react';
import { X, ExternalLink, ShieldCheck, Video } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';

interface JitsiModalProps {
  lang: Language;
  roomId: string;
  displayName: string;
  onClose: () => void;
}

export const JitsiModal: React.FC<JitsiModalProps> = ({
  lang,
  roomId,
  displayName,
  onClose,
}) => {
  const tr = t(lang);
  const encodedName = encodeURIComponent(displayName || 'Family Member');
  const jitsiUrl = `https://meet.jit.si/${roomId}#userInfo.displayName="${encodedName}"&config.prejoinPageEnabled=false&config.startWithAudioMuted=false`;
  const externalUrl = `https://meet.jit.si/${roomId}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col animate-fade-in">
      <div className="safe-top px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shrink-0">
            <Video className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-white text-sm sm:text-base truncate">
              {tr.familyVideoRoom}
            </h2>
            <p className="text-[11px] text-emerald-400 inline-flex items-center gap-1 truncate">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              {roomId}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {tr.openJitsiExternal}
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
          >
            <X className="w-4 h-4" />
            {tr.endCall}
          </button>
        </div>
      </div>

      <div className="flex-1 relative bg-slate-950">
        <iframe
          title={tr.familyVideoRoom}
          src={jitsiUrl}
          allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
          className="w-full h-full border-0"
        />
      </div>

      <div className="sm:hidden safe-bottom px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex justify-center">
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          {tr.openJitsiExternal}
        </a>
      </div>
    </div>
  );
};
