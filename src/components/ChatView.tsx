import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Phone,
  Video,
  Send,
  Mic,
  Square,
  X,
  Reply,
  Smile,
  Clock,
  Check,
  Lock,
  MapPin,
  Users,
  VideoIcon,
} from 'lucide-react';
import { ChatRoom, Language, MemberProfile, Message, ReplyPreview } from '../types';
import { formatDuration, formatShortTime, t } from '../lib/i18n';
import { QUICK_REACTIONS } from '../lib/avatars';
import { VoiceRecorder } from '../lib/audio';
import { Avatar } from './Avatar';
import { VoiceNotePlayer } from './VoiceNotePlayer';

interface ChatViewProps {
  room: ChatRoom;
  messages: Message[];
  members: MemberProfile[];
  currentUser: MemberProfile;
  lang: Language;
  darkMode: boolean;
  onBack?: () => void;
  onSendText: (text: string, replyTo?: ReplyPreview | null) => Promise<void> | void;
  onSendVoice: (dataUrl: string, durationSec: number, replyTo?: ReplyPreview | null) => Promise<void> | void;
  onToggleReaction: (messageId: string, emoji: string, currentlyReacted: boolean) => void;
  onInspectMember: (member: MemberProfile) => void;
  onStartVoiceCall?: (peer: MemberProfile) => void;
  onStartVideoCall?: (peer: MemberProfile) => void;
  onOpenFamilyVideoRoom?: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  room,
  messages,
  members,
  currentUser,
  lang,
  darkMode,
  onBack,
  onSendText,
  onSendVoice,
  onToggleReaction,
  onInspectMember,
  onStartVoiceCall,
  onStartVideoCall,
  onOpenFamilyVideoRoom,
}) => {
  const tr = t(lang);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<ReplyPreview | null>(null);
  const [pickerMsgId, setPickerMsgId] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [voiceError, setVoiceError] = useState('');
  const recorderRef = useRef<VoiceRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const memberMap = new Map(members.map((m) => [m.uid, m]));
  const peerMember =
    room.type === 'dm'
      ? memberMap.get(room.memberIds.find((id) => id !== currentUser.uid) || '') || null
      : null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, room.id]);

  useEffect(() => {
    return () => {
      recorderRef.current?.cancel();
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    };
  }, []);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    const currentReply = replyTo;
    setReplyTo(null);
    await onSendText(text, currentReply);
  };

  const startRecording = async () => {
    setVoiceError('');
    try {
      const rec = new VoiceRecorder();
      await rec.start();
      recorderRef.current = rec;
      setRecording(true);
      setRecordSec(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSec((s) => s + 1);
      }, 1000);
    } catch {
      setVoiceError(tr.micDenied);
      setTimeout(() => setVoiceError(''), 3500);
    }
  };

  const stopRecording = async () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    const rec = recorderRef.current;
    recorderRef.current = null;
    setRecording(false);
    if (!rec) return;
    try {
      const note = await rec.stop();
      const currentReply = replyTo;
      setReplyTo(null);
      await onSendVoice(note.dataUrl, note.durationSec, currentReply);
    } catch (err) {
      const msg = (err as Error).message === 'TOO_SHORT' ? tr.voiceTooShort : tr.micDenied;
      setVoiceError(msg);
      setTimeout(() => setVoiceError(''), 3000);
    }
  };

  const cancelRecording = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    recorderRef.current?.cancel();
    recorderRef.current = null;
    setRecording(false);
    setRecordSec(0);
  };

  const handleHeaderTap = () => {
    if (room.type === 'dm' && peerMember) {
      onInspectMember(peerMember);
    }
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      {/* Header / Profile Bar */}
      <div className="safe-top shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 px-3 py-2.5 flex items-center gap-2.5 shadow-sm z-10">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        {/* Tappable Profile Bar */}
        <button
          type="button"
          onClick={handleHeaderTap}
          className={`flex-1 min-w-0 flex items-center gap-3 text-left rounded-2xl p-1 -m-1 transition ${
            room.type === 'dm' ? 'hover:bg-slate-100 dark:hover:bg-slate-800/70 active:scale-[0.99]' : 'cursor-default'
          }`}
        >
          {room.type === 'dm' && peerMember ? (
            <Avatar
              name={peerMember.name}
              color={peerMember.avatarColor}
              emoji={peerMember.avatarEmoji}
              size="md"
              online={peerMember.online}
              showStatus
            />
          ) : room.type === 'public' ? (
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Users className="w-5 h-5" />
            </div>
          ) : (
            <Avatar name={room.name} color={room.color || 'ocean'} size="md" />
          )}

          <div className="min-w-0 flex-1">
            <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">
              {room.type === 'public' ? tr.publicRoomTitle : peerMember?.name || room.name}
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
              {room.type === 'dm' && peerMember ? (
                <>
                  <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span className="truncate">
                    {peerMember.location?.placeLabel || tr.tapProfileForLocation}
                  </span>
                </>
              ) : room.type === 'public' ? (
                <span>{tr.publicRoomSub}</span>
              ) : (
                <span>{tr.membersCount(room.memberIds.length)}</span>
              )}
            </div>
          </div>
        </button>

        {/* Call Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {room.type === 'dm' && peerMember && (
            <>
              <button
                type="button"
                onClick={() => onStartVoiceCall?.(peerMember)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition"
                title={tr.voiceCall}
                aria-label={tr.voiceCall}
              >
                <Phone className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onStartVideoCall?.(peerMember)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition"
                title={tr.videoCall}
                aria-label={tr.videoCall}
              >
                <Video className="w-5 h-5" />
              </button>
            </>
          )}

          {room.type === 'public' && onOpenFamilyVideoRoom && (
            <button
              type="button"
              onClick={onOpenFamilyVideoRoom}
              className="px-3 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/20 active:scale-95 transition"
              title={tr.familyVideoSub}
            >
              <VideoIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{tr.familyVideoRoom}</span>
              <span className="sm:hidden">Jitsi</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div
        className={`flex-1 overflow-y-auto custom-scroll px-3 sm:px-5 py-4 space-y-2.5 ${
          darkMode ? 'chat-bg-dark' : 'chat-bg-light'
        }`}
        onClick={() => setPickerMsgId(null)}
      >
        {/* Encryption notice pill */}
        <div className="flex justify-center pb-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm text-[11px] font-medium text-slate-500 dark:text-slate-400 shadow-sm border border-slate-200/60 dark:border-slate-700/60">
            <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>{tr.encryptedChatNotice}</span>
          </div>
        </div>

        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="w-14 h-14 rounded-3xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-2xl mb-3">
              👋
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {tr.noMessagesYet}
            </p>
          </div>
        )}

        {messages.map((msg) => {
          const isMine = msg.senderId === currentUser.uid;
          const sender = memberMap.get(msg.senderId);
          const displaySender = sender?.name || msg.senderName;
          const reactionEntries = Object.entries(msg.reactions || {}).filter(
            ([, uids]) => Array.isArray(uids) && uids.length > 0
          );

          return (
            <div
              key={msg.id}
              className={`flex gap-2 group ${isMine ? 'justify-end' : 'justify-start'}`}
            >
              {!isMine && room.type !== 'dm' && (
                <button
                  type="button"
                  onClick={() => sender && onInspectMember(sender)}
                  className="self-end mb-1 shrink-0"
                >
                  <Avatar
                    name={displaySender}
                    color={sender?.avatarColor || 'emerald'}
                    emoji={sender?.avatarEmoji}
                    size="xs"
                  />
                </button>
              )}

              <div className={`max-w-[82%] sm:max-w-[70%] relative flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                {/* Quick action floating bar */}
                <div
                  className={`flex items-center gap-1 mb-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition ${
                    isMine ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPickerMsgId(pickerMsgId === msg.id ? null : msg.id);
                    }}
                    className="p-1 rounded-full bg-white/90 dark:bg-slate-800 text-slate-500 hover:text-emerald-500 shadow-sm border border-slate-200/70 dark:border-slate-700"
                    aria-label="React"
                  >
                    <Smile className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReplyTo({
                        messageId: msg.id,
                        senderId: msg.senderId,
                        senderName: isMine ? currentUser.name : displaySender,
                        snippet:
                          msg.type === 'voice'
                            ? `🎤 ${tr.voiceNote} (${formatDuration(msg.voiceDurationSec || 1)})`
                            : msg.text.slice(0, 70),
                        type: msg.type,
                      })
                    }
                    className="p-1 rounded-full bg-white/90 dark:bg-slate-800 text-slate-500 hover:text-emerald-500 shadow-sm border border-slate-200/70 dark:border-slate-700"
                    aria-label={tr.replyingTo}
                  >
                    <Reply className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Reaction picker popover */}
                {pickerMsgId === msg.id && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute -top-9 z-20 flex items-center gap-1 px-2 py-1 rounded-full bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 animate-fade-in ${
                      isMine ? 'right-0' : 'left-0'
                    }`}
                  >
                    {QUICK_REACTIONS.map((emoji) => {
                      const reacted = (msg.reactions?.[emoji] || []).includes(currentUser.uid);
                      return (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            onToggleReaction(msg.id, emoji, reacted);
                            setPickerMsgId(null);
                          }}
                          className={`text-lg hover:scale-125 transition px-0.5 rounded-full ${
                            reacted ? 'bg-emerald-100 dark:bg-emerald-900/50' : ''
                          }`}
                        >
                          {emoji}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Message Bubble */}
                <div
                  className={`rounded-2xl px-3.5 py-2.5 shadow-sm ${
                    isMine
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-br-md'
                      : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-md border border-slate-200/60 dark:border-slate-700/60'
                  }`}
                >
                  {!isMine && room.type !== 'dm' && (
                    <button
                      type="button"
                      onClick={() => sender && onInspectMember(sender)}
                      className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline mb-0.5 block"
                    >
                      {displaySender}
                    </button>
                  )}

                  {msg.replyTo && (
                    <div
                      className={`mb-1.5 pl-2.5 py-1 pr-2 rounded-xl border-l-2 text-[11px] ${
                        isMine
                          ? 'bg-white/15 border-white/80 text-emerald-50'
                          : 'bg-slate-100 dark:bg-slate-700/70 border-emerald-500 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="font-bold">{msg.replyTo.senderName}</div>
                      <div className="truncate">{msg.replyTo.snippet}</div>
                    </div>
                  )}

                  {msg.decryptionFailed ? (
                    <p className="text-xs italic opacity-80">{tr.decryptionError}</p>
                  ) : msg.type === 'voice' && msg.voiceDataUrl ? (
                    <VoiceNotePlayer
                      src={msg.voiceDataUrl}
                      durationSec={msg.voiceDurationSec}
                      isMine={isMine}
                    />
                  ) : (
                    <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">
                      {msg.text}
                    </p>
                  )}

                  <div
                    className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                      isMine ? 'text-emerald-50/85' : 'text-slate-400'
                    }`}
                  >
                    <span>{formatShortTime(msg.createdAt, lang)}</span>
                    {isMine &&
                      (msg.pending ? (
                        <span title={tr.pendingSync} className="inline-flex">
                          <Clock className="w-3 h-3" />
                        </span>
                      ) : (
                        <Check className="w-3 h-3" />
                      ))}
                  </div>
                </div>

                {/* Reaction chips */}
                {reactionEntries.length > 0 && (
                  <div className={`flex flex-wrap gap-1 mt-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                    {reactionEntries.map(([emoji, uids]) => {
                      const reacted = uids.includes(currentUser.uid);
                      return (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => onToggleReaction(msg.id, emoji, reacted)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold shadow-sm border transition ${
                            reacted
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <span>{emoji}</span>
                          <span className="text-[11px]">{uids.length}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="shrink-0 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 px-3 py-2.5 pb-safe">
        {voiceError && (
          <div className="mb-2 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-xs font-semibold">
            {voiceError}
          </div>
        )}

        {replyTo && (
          <div className="mb-2 flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-l-4 border-emerald-500">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                {tr.replyingTo} {replyTo.senderName}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                {replyTo.snippet}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {recording ? (
          <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
            <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                {tr.recording} {formatDuration(recordSec)}
              </div>
              <div className="text-[10px] text-rose-500/80">{tr.tapToStop}</div>
            </div>
            <button
              type="button"
              onClick={cancelRecording}
              className="p-2 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600"
              aria-label={tr.cancel}
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={stopRecording}
              className="px-3.5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              {tr.send}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex items-end gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={tr.typeMessage}
              className="flex-1 rounded-2xl bg-slate-100 dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {draft.trim() ? (
              <button
                type="submit"
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white flex items-center justify-center shadow-md shadow-emerald-500/25 active:scale-95 transition shrink-0"
                aria-label={tr.send}
              >
                <Send className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 flex items-center justify-center active:scale-95 transition shrink-0"
                aria-label={tr.voiceNote}
                title={tr.voiceNote}
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
