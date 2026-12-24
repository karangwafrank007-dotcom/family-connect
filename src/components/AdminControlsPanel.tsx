import React, { useState } from 'react';
import {
  Shield,
  Copy,
  Check,
  Share2,
  Eye,
  EyeOff,
  UserCheck,
  UserX,
  Trash2,
  Link2,
  X,
} from 'lucide-react';
import { Language, MemberProfile, SavedSpace } from '../types';
import { t } from '../lib/i18n';
import { buildMagicInviteLink } from '../lib/crypto';
import { Avatar } from './Avatar';

interface AdminControlsPanelProps {
  space: SavedSpace;
  lang: Language;
  requireApproval: boolean;
  pendingMembers: MemberProfile[];
  approvedMembers: MemberProfile[];
  onToggleApproval: (next: boolean) => Promise<void> | void;
  onApprove: (uid: string) => Promise<void> | void;
  onReject: (uid: string) => Promise<void> | void;
  onRemoveMember: (uid: string) => Promise<void> | void;
  onClose: () => void;
}

export const AdminControlsPanel: React.FC<AdminControlsPanelProps> = ({
  space,
  lang,
  requireApproval,
  pendingMembers,
  approvedMembers,
  onToggleApproval,
  onApprove,
  onReject,
  onRemoveMember,
  onClose,
}) => {
  const tr = t(lang);
  const [showPass, setShowPass] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toggling, setToggling] = useState(false);

  const magicLink = buildMagicInviteLink(space.spaceName, space.spacePassword);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(magicLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt(tr.copyMagicLink, magicLink);
    }
  };

  const shareLink = async () => {
    const msg = tr.inviteMessage(space.spaceName, space.spacePassword, magicLink);
    if (navigator.share) {
      try {
        await navigator.share({ title: space.spaceName, text: msg });
        return;
      } catch {
        // fallback
      }
    }
    copyLink();
  };

  const handleToggle = async () => {
    setToggling(true);
    try {
      await onToggleApproval(!requireApproval);
    } finally {
      setToggling(false);
    }
  };

  const removableMembers = approvedMembers.filter((m) => !m.isCurrentUser && !m.isDemo);

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl overflow-hidden animate-slide-up max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-slate-900 dark:text-white leading-tight">
                {tr.adminControlsTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {tr.adminControlsSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5 pb-safe">
          {/* Magic Invite Link Card */}
          <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-slate-800 border border-emerald-200/70 dark:border-emerald-800/60 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <Link2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {tr.magicInviteTitle}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  {tr.magicInviteDesc}
                </p>
              </div>
            </div>

            <div className="text-[11px] font-mono bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 break-all text-slate-700 dark:text-slate-200" dir="ltr">
              {magicLink}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? tr.magicLinkCopied : tr.copyMagicLink}
              </button>
              <button
                type="button"
                onClick={shareLink}
                className="py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="w-4 h-4" />
                {tr.shareMagicLink}
              </button>
            </div>
          </div>

          {/* Credentials */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2 border border-slate-200/70 dark:border-slate-700">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {tr.credentialsLabel}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">{tr.spaceNameLabel}:</span>
              <span className="font-bold text-slate-900 dark:text-white">{space.spaceName}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">{tr.spacePasswordLabel}:</span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-slate-900 dark:text-white" dir="ltr">
                  {showPass ? space.spacePassword : '••••••••'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Require Approval Toggle */}
          <button
            type="button"
            onClick={handleToggle}
            disabled={toggling}
            className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between gap-3 text-start transition"
          >
            <div className="min-w-0">
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {tr.requireApprovalLabel}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {tr.requireApprovalDesc}
              </p>
            </div>
            <div
              className={`w-12 h-7 rounded-full p-1 transition shrink-0 flex items-center ${
                requireApproval ? 'bg-emerald-500 justify-end' : 'bg-slate-300 dark:bg-slate-600 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow" />
            </div>
          </button>

          {/* Pending Join Requests */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {tr.pendingRequestsTitle(pendingMembers.length)}
            </h3>
            {pendingMembers.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3.5 text-xs text-slate-500 dark:text-slate-400 text-center">
                {tr.noPendingRequests}
              </div>
            ) : (
              <div className="space-y-2">
                {pendingMembers.map((m) => (
                  <div
                    key={m.uid}
                    className="rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 flex items-center gap-3"
                  >
                    <Avatar name={m.name} color={m.avatarColor} emoji={m.avatarEmoji} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {m.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {m.roleLabel || tr.pendingBadge}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onApprove(m.uid)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                        title={tr.approveBtn}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{tr.approveBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onReject(m.uid)}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1"
                        title={tr.rejectBtn}
                      >
                        <UserX className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{tr.rejectBtn}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Manage Members */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {tr.manageMembersTitle(removableMembers.length)}
            </h3>
            {removableMembers.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3.5 text-xs text-slate-500 dark:text-slate-400 text-center">
                {tr.joinedCount(approvedMembers.length)}
              </div>
            ) : (
              <div className="space-y-2">
                {removableMembers.map((m) => (
                  <div
                    key={m.uid}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3 flex items-center gap-3"
                  >
                    <Avatar name={m.name} color={m.avatarColor} emoji={m.avatarEmoji} size="sm" online={m.online} showStatus />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {m.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {m.location?.placeLabel || m.roleLabel || (m.online ? tr.online : tr.offline)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(tr.removeMemberConfirm(m.name))) {
                          onRemoveMember(m.uid);
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {tr.removeBtn}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
